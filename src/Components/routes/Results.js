import React, { Component } from 'react';

export default class Results extends Component {
  state = {
    candidatesRecord: [],
  }

  componentWillMount() {
    this.getResults();
  }

  getResults() {
    const results = JSON.parse(localStorage.getItem('candidatesRecord'));
    this.setState({
      candidatesRecord: results
    })
  }

  handleExportExcel = () => {
    const records = this.state.candidatesRecord;
    if (!Array.isArray(records) || records.length === 0) {
      return;
    }

    const headers = ['Serial No', 'Name', 'Score', 'Test Start Time', 'Duration', 'No. of Questions'];

    const escapeCsv = (value) => {
      if (value === null || value === undefined) {
        return '';
      }
      const str = String(value);
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = records.map(record => {
      const data = record.candidateData;
      const name = Array.isArray(data) ? data[0] && data[0].fullName : data && data.fullName;
      const displayName = name || 'Peserta';
      const numericScore = Number(record.score) || 0;

      const startTimestamp = record.testStartedAt || record.takenAt;
      let startTimeDisplay = '';
      if (startTimestamp) {
        const d = new Date(startTimestamp);
        if (!Number.isNaN(d.getTime())) {
          startTimeDisplay = `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
        }
      }

      const durationDisplay = record.used === 'Timed Up' ? 'Timed Up' : record.used || '';

      return [
        record.candidateRecordNo || '',
        displayName,
        numericScore,
        startTimeDisplay,
        durationDisplay,
        50
      ];
    });

    const csvContent = [headers]
      .concat(rows)
      .map(row => row.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hasil_ujian_aws_ccp.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  render() {
    console.log(this.state.candidatesRecord);

    return (
      <center>
        <h2 style={{textAlign: "center"}}>Admas I.T Place Students Result Sheet</h2>
        <button
          style={{ marginTop: 16, padding: '6px 14px', cursor: 'pointer' }}
          onClick={this.handleExportExcel}
        >
          Export Hasil Tes (Excel)
        </button>
        <table border="1" style={{ marginTop: 30, width: "1000px" }}>
          <thead>
            <tr>
              <th> Serial No </th>
              <th> Names </th>
              <th> Scores </th>
              <th> Test Start Time </th>
              <th> No. of Questions </th>
            </tr>
          </thead>
          
          {!!this.state.candidatesRecord ? 
          <tbody style={{ textAlign: "center" }}>
              {
                this.state.candidatesRecord.map((candidateRecord) => (
                  <tr key={candidateRecord.candidateRecordNo}>
                    <td> {candidateRecord.candidateRecordNo} </td>
                    <td> {candidateRecord.candidateData[0].fullName} </td>
                    <td> {candidateRecord.score} </td>
                    <td>
                      {(() => {
                        const startTimestamp = candidateRecord.testStartedAt || candidateRecord.takenAt;
                        if (!startTimestamp) {
                          return '-';
                        }
                        const d = new Date(startTimestamp);
                        if (Number.isNaN(d.getTime())) {
                          return '-';
                        }
                        return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
                      })()}
                    </td>
                    <td> 50 </td>
                  </tr>
                ))
              }
              </tbody> 
             : 
             <tbody>
               <tr>
                 <td colSpan="5" style={{textAlign: "center"}}> No result found </td>
               </tr>
             </tbody> 
            }
            
        </table>
      </center>
    )
  }
}
