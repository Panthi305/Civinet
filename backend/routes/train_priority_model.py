import sys
import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib

# Add parent dir to sys.path to import db properly
parent_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)

from db import issues_collection  # Import after fixing sys.path

def fetch_issues():
    """
    Fetches issues with 'In Progress' status from the database.
    """
    cursor = issues_collection.find({"status": "In Progress"})
    data = []
    for doc in cursor:
        title = doc.get("title", "")
        description = doc.get("description", "")
        category = doc.get("category", "")
        sla = int(doc.get("slaHours", 72))  # default SLA if missing
        text = title + " " + description
        data.append({
            "title": title,
            "description": description,
            "category": category,
            "text": text,
            "slaHours": sla
        })
    return pd.DataFrame(data)

def compute_priority_labels(df):
    """
    Compute a simple priority label based on keywords and SLA.
    """
    critical_keywords = ['critical', 'urgent', 'bug', 'high priority', 'crash', 'security']
    df['priority_score'] = 0

    for keyword in critical_keywords:
        df.loc[df['text'].str.contains(keyword, case=False, na=False), 'priority_score'] += 2

    # Lower SLA should have higher priority
    df['priority_score'] += (72 - df['slaHours']) / 10

    # Ensure unique bins for pd.cut
    min_score = df['priority_score'].min()
    max_score = df['priority_score'].max()
    
    if min_score == max_score:
        # All scores are same, assign medium priority
        df['priority_label'] = 1
    else:
        # Create 3 bins: low, medium, high
        bins = [min_score - 1, min_score + (max_score - min_score)/3, min_score + 2*(max_score - min_score)/3, max_score + 1]
        df['priority_label'] = pd.cut(df['priority_score'], bins=bins, labels=[0, 1, 2])

    return df

def vectorize_text(df):
    """
    Vectorize the text data using TF-IDF and combine with category and SLA.
    """
    vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
    X_text = vectorizer.fit_transform(df['text'])

    # Combine TF-IDF features + category one-hot + SLA
    X = pd.concat([
        pd.DataFrame(X_text.toarray()),
        pd.get_dummies(df['category'], prefix='cat'),
        df[['slaHours']].reset_index(drop=True)
    ], axis=1)

    # Ensure all column names are strings
    X.columns = X.columns.map(str)

    return X, vectorizer

def train_model(X, y):
    """
    Train RandomForestClassifier to predict priority
    """
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    clf = RandomForestClassifier(n_estimators=200, random_state=42)
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {acc:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    return clf

def save_models(model, vectorizer):
    """
    Save trained model and vectorizer
    """
    os.makedirs("models", exist_ok=True)
    joblib.dump(model, "models/priority_rf_model.joblib")
    joblib.dump(vectorizer, "models/tfidf_vectorizer.joblib")
    print("Models saved in 'models/' directory")
def rank_issues(df):
    """
    Rank issues by priority_score (higher = more urgent)
    """
    df['priority_score'] = 0
    critical_keywords = ['critical', 'urgent', 'bug', 'high priority', 'crash', 'security']

    for keyword in critical_keywords:
        df.loc[df['text'].str.contains(keyword, case=False, na=False), 'priority_score'] += 2

    # Lower SLA means higher urgency
    df['priority_score'] += (72 - df['slaHours']) / 10

    # Optional: you can boost certain categories
    category_boost = {
        "Garbage": 2,
        "Water": 3,
        "Electricity": 2
    }
    df['priority_score'] += df['category'].map(category_boost).fillna(0)

    # Sort by score descending
    df_sorted = df.sort_values(by='priority_score', ascending=False).reset_index(drop=True)

    # Display
    print("\n--- Issue Priority Ranking ---")
    for idx, row in df_sorted.iterrows():
        print(f"Rank {idx+1}: {row['title']} | Category: {row['category']} | SLA: {row['slaHours']} | Score: {row['priority_score']:.2f}")

    return df_sorted

def main():
    print("Fetching issues from DB...")
    df = fetch_issues()
    if df.empty:
        print("No issues with status 'In Progress' found.")
        return

    print(f"Loaded {len(df)} issues")
    ranked_df = rank_issues(df)
    df = compute_priority_labels(df)
    X, vectorizer = vectorize_text(df)
    y = df['priority_label']

    print("Training priority prediction model...")
    model = train_model(X, y)

    save_models(model, vectorizer)
    print("Done!")

if __name__ == "__main__":
    main()
