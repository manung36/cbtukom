import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import Divider from '@material-ui/core/Divider';
import CloudUpload from '@material-ui/icons/CloudUpload';

const styles = theme => ({
  root: {
    ...theme.mixins.gutters(),
    paddingTop: theme.spacing.unit * 3,
    paddingBottom: theme.spacing.unit * 4,
    margin: '40px auto',
    maxWidth: 960,
    borderRadius: 16,
    background: 'linear-gradient(135deg, rgba(0,193,194,0.08), rgba(0,120,121,0.12))',
    boxShadow: '0 18px 45px rgba(0,80,81,0.18)',
    border: '1px solid rgba(0,193,194,0.25)'
  },
  header: {
    marginBottom: theme.spacing.unit * 3,
    textAlign: 'center'
  },
  title: {
    fontWeight: 700,
    letterSpacing: 1,
    color: '#005051'
  },
  subtitle: {
    marginTop: theme.spacing.unit,
    color: '#004041'
  },
  backButton: {
    color: '#005051',
    borderColor: 'rgba(0,193,194,0.9)',
    '&:hover': {
      backgroundColor: 'rgba(0,193,194,0.08)',
      borderColor: 'rgba(0,193,194,1)'
    }
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    marginTop: theme.spacing.unit * 4
  },
  card: {
    flex: '1 1 260px',
    margin: theme.spacing.unit * 1.5,
    padding: theme.spacing.unit * 3,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    boxShadow: '0 14px 36px rgba(0,80,81,0.14)',
    border: '1px solid rgba(0,193,194,0.15)'
  },
  cardTitle: {
    fontWeight: 600,
    color: '#005051',
    marginBottom: theme.spacing.unit
  },
  cardText: {
    color: '#455a64',
    marginBottom: theme.spacing.unit * 2
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-start'
  },
  uploadIcon: {
    marginRight: theme.spacing.unit
  },
  statsSection: {
    marginTop: theme.spacing.unit * 4
  },
  statsHeader: {
    marginBottom: theme.spacing.unit * 2,
    color: '#004041',
    fontWeight: 600
  },
  statsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.unit * 2
  },
  statCard: {
    flex: '1 1 200px',
    marginRight: theme.spacing.unit * 2,
    marginBottom: theme.spacing.unit * 2,
    padding: theme.spacing.unit * 2,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    boxShadow: '0 8px 20px rgba(0,80,81,0.10)',
    border: '1px solid rgba(0,193,194,0.18)'
  },
  statValue: {
    fontSize: 24,
    fontWeight: 700,
    color: '#005051'
  },
  statLabel: {
    marginTop: theme.spacing.unit,
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: '#607d8b'
  },
  statsTable: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: theme.spacing.unit * 1.5
  },
  statsTableHead: {
    backgroundColor: 'rgba(0,193,194,0.08)'
  },
  statsTh: {
    padding: '8px 10px',
    fontSize: 12,
    textAlign: 'left',
    color: '#004041',
    borderBottom: '1px solid rgba(0,0,0,0.08)'
  },
  statsTd: {
    padding: '7px 10px',
    fontSize: 12,
    borderBottom: '1px solid rgba(0,0,0,0.04)',
    color: '#455a64'
  }
});

class Mastering extends Component {
  handleExportExcel = (records) => {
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
    const { classes, history } = this.props;

    let candidatesRecord = [];
    try {
      const stored = JSON.parse(localStorage.getItem('candidatesRecord'));
      if (Array.isArray(stored)) {
        candidatesRecord = stored;
      }
    } catch (e) {
      candidatesRecord = [];
    }

    const totalParticipants = candidatesRecord.length;

    let totalScore = 0;
    let bestScore = null;
    let bestParticipant = '';
    let lastTestDate = null;

    candidatesRecord.forEach(record => {
      const numericScore = Number(record.score) || 0;
      totalScore += numericScore;

      if (bestScore === null || numericScore > bestScore) {
        bestScore = numericScore;
        const data = record.candidateData;
        const name = Array.isArray(data) ? data[0] && data[0].fullName : data && data.fullName;
        bestParticipant = name || 'Peserta';
      }

      const startTimestamp = record.testStartedAt || record.takenAt;

      if (startTimestamp) {
        const dateValue = new Date(startTimestamp);
        if (!Number.isNaN(dateValue.getTime())) {
          if (!lastTestDate || dateValue > lastTestDate) {
            lastTestDate = dateValue;
          }
        }
      }
    });

    const averageScore = totalParticipants > 0 ? Math.round((totalScore / totalParticipants) * 100) / 100 : 0;

    const lastTests = candidatesRecord
      .slice()
      .sort((a, b) => {
        const aNo = a.candidateRecordNo || 0;
        const bNo = b.candidateRecordNo || 0;
        return bNo - aNo;
      })
      .slice(0, 5);

    return (
      <div className="px-4 py-8">
        <Paper className={classes.root} elevation={0}>
          <div className={classes.header}>
            <Typography variant="headline" component="h2" className={classes.title}>
              Mastering Data Soal
            </Typography>
            <Typography variant="body1" component="p" className={classes.subtitle}>
              Kelola bank soal untuk ujian: entri soal satu per satu atau upload soal secara massal.
            </Typography>
            <div style={{ marginTop: 16 }}>
              <Button
                variant="outlined"
                className={`${classes.backButton} ccti-pill-button`}
                onClick={() => history.goBack()}
              >
                Back
              </Button>
            </div>
          </div>

          <Divider className="border-cctiTosca-300" />

          <div className={classes.grid}>
            <div className={classes.card}>
              <Typography variant="subheading" className={classes.cardTitle}>
                Entri Bank Soal
              </Typography>
              <Typography variant="body2" className={classes.cardText}>
                Buat atau ubah soal secara manual. Cocok untuk penyesuaian detail pada beberapa soal tertentu.
              </Typography>
              <div className={classes.actions}>
                <Button
                  variant="contained"
                  className="ccti-pill-button bg-cctiTosca-500 hover:bg-cctiTosca-600 text-white font-semibold px-5"
                >
                  Buka Form Entri
                </Button>
              </div>
            </div>

            <div className={classes.card}>
              <Typography variant="subheading" className={classes.cardTitle}>
                Upload Soal Massal
              </Typography>
              <Typography variant="body2" className={classes.cardText}>
                Upload banyak soal sekaligus dari file CSV atau format lain yang disepakati.
              </Typography>
              <div className={classes.actions}>
                <Button
                  variant="contained"
                  className="ccti-pill-button bg-cctiTosca-500 hover:bg-cctiTosca-600 text-white font-semibold px-5 flex items-center"
                >
                  <CloudUpload className={classes.uploadIcon} />
                  Upload Soal
                </Button>
              </div>
            </div>
          </div>

          {totalParticipants > 0 && (
            <div className={classes.statsSection}>
              <Typography variant="subheading" className={classes.statsHeader}>
                Ringkasan Peserta Ujian
              </Typography>

              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  className="ccti-pill-button"
                  onClick={() => this.handleExportExcel(candidatesRecord)}
                >
                  Export Hasil Tes (Excel)
                </Button>
              </div>

              <div className={classes.statsGrid}>
                <div className={classes.statCard}>
                  <div className={classes.statValue}>{totalParticipants}</div>
                  <div className={classes.statLabel}>Total Peserta</div>
                </div>
                <div className={classes.statCard}>
                  <div className={classes.statValue}>{averageScore}</div>
                  <div className={classes.statLabel}>Rata-rata Skor</div>
                </div>
                {bestScore !== null && (
                  <div className={classes.statCard}>
                    <div className={classes.statValue}>{bestScore}</div>
                    <div className={classes.statLabel}>Skor Tertinggi ({bestParticipant})</div>
                  </div>
                )}
                {lastTestDate && (
                  <div className={classes.statCard}>
                    <div className={classes.statValue}>
                      {lastTestDate.toLocaleDateString()} {lastTestDate.toLocaleTimeString()}
                    </div>
                    <div className={classes.statLabel}>Tes Terakhir Diikuti</div>
                  </div>
                )}
              </div>

              <Typography variant="body2" className={classes.cardText}>
                Peserta terbaru yang telah mengikuti tes:
              </Typography>

              <table className={classes.statsTable}>
                <thead className={classes.statsTableHead}>
                  <tr>
                    <th className={classes.statsTh}>#</th>
                    <th className={classes.statsTh}>Nama Peserta</th>
                    <th className={classes.statsTh}>Skor</th>
                    <th className={classes.statsTh}>Waktu Tes</th>
                  </tr>
                </thead>
                <tbody>
                  {lastTests.map(record => {
                    const data = record.candidateData;
                    const name = Array.isArray(data) ? data[0] && data[0].fullName : data && data.fullName;
                    const displayName = name || 'Peserta';
                    const numericScore = Number(record.score) || 0;

                    let displayDate = '-';
                    const startTimestamp = record.testStartedAt || record.takenAt;
                    if (startTimestamp) {
                      const d = new Date(startTimestamp);
                      if (!Number.isNaN(d.getTime())) {
                        displayDate = `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`;
                      }
                    }

                    return (
                      <tr key={record.candidateRecordNo}>
                        <td className={classes.statsTd}>{record.candidateRecordNo}</td>
                        <td className={classes.statsTd}>{displayName}</td>
                        <td className={classes.statsTd}>{numericScore}</td>
                        <td className={classes.statsTd}>{displayDate}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <Divider className="mt-6 border-cctiTosca-200" />

          <Typography variant="caption" component="p" className="mt-4 text-slate-600">
            Catatan: aksi simpan ke database Neon untuk menu ini akan dihubungkan pada tahap berikutnya.
          </Typography>
        </Paper>
      </div>
    );
  }
}

Mastering.propTypes = {
  classes: PropTypes.object.isRequired
};

export default withStyles(styles)(Mastering);
