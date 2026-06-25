import React from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import './OfficerWorkboard.css';
import { FaClock, FaCalendarAlt, FaUser } from 'react-icons/fa';

const OfficerWorkboard = ({ allIssues, handleUpdateStatus }) => {
  const kanbanStatuses = ['In Progress', 'Resolved'];

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId;
    const issueId = result.draggableId;
    handleUpdateStatus(issueId, newStatus);
  };

  return (
    <section id="workboard" className="workboard-section">
      <div className="workboard-container">
        <h2 className="section-title">Workboard</h2>
        <p className="section-subtitle">Drag and drop issues to update their status.</p>
        
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="kanban-board">
            {kanbanStatuses.map(status => (
              <Droppable droppableId={status} key={status} isCombineEnabled={false}>
                {(provided) => (
                  <div className="kanban-column" {...provided.droppableProps} ref={provided.innerRef}>
                    <h3 className="column-title">{status}</h3>
                    <div className="kanban-cards-container">
                      {allIssues.filter(i => i.status === status).map((issue, index) => {
                        const timeElapsed = (new Date() - new Date(issue.created_at)) / 3600000;
                        const remaining = issue.slaHours - timeElapsed;
                        const isBreached = remaining < 0;

                        return (
                          <Draggable key={issue._id} draggableId={issue._id} index={index}>
                            {(provided) => (
                              <div
                                className={`kanban-card ${isBreached ? 'breached' : ''}`}
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              >
                                <h4 className="card-title">{issue.title}</h4>
                                <div className="card-details">
                                  <div className="card-detail-item">
                                    <FaCalendarAlt size={12} className="card-icon" />
                                    <span>Reported: {new Date(issue.created_at).toLocaleDateString()}</span>
                                  </div>
                                  <div className="card-detail-item">
                                    <FaUser size={12} className="card-icon" />
                                    <span>Assigned: {issue.assigned_officer}</span>
                                  </div>
                                </div>
                                {status !== 'Resolved' && (
                                  <button 
                                    onClick={() => handleUpdateStatus(issue._id, 'Resolved')}
                                    className="resolve-btn"
                                  >
                                    Mark Resolved
                                  </button>
                                )}
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </div>
    </section>
  );
};

export default OfficerWorkboard;