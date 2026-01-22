import React from 'react';
import { useParams } from 'react-router-dom';

const CounselorDetail = () => {
  const { id } = useParams();

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Counselor Profile</h1>
          </div>
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <p>Counselor detail page for ID: {id}</p>
            <p>This page will show detailed counselor information, availability, and booking options.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounselorDetail; 