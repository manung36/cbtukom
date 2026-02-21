import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import Divider from '@material-ui/core/Divider';
import Button from '@material-ui/core/Button';
import { Link } from 'react-router-dom';

const styles = theme => ({
  root: {
    ...theme.mixins.gutters(),
    paddingTop: theme.spacing.unit * 3,
    paddingBottom: theme.spacing.unit * 4,
    textAlign: 'center',
    margin: '40px auto',
    maxWidth: 900,
    borderRadius: 18,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.96), rgba(224,247,250,0.95))',
    boxShadow: '0 18px 45px rgba(0,80,81,0.18)',
    border: '1px solid rgba(0,193,194,0.18)'
  },
  title: {
    fontWeight: 700,
    letterSpacing: 1,
    color: '#005051'
  },
  text: {
    marginTop: theme.spacing.unit * 2,
    color: '#004041',
    lineHeight: 1.7
  }
});

class Landing extends React.Component {
  componentWillMount() {
    this.checkAndInitializeCandidatesRecord();
  }

  checkAndInitializeCandidatesRecord() {
    const getCandidateRecord = JSON.parse(localStorage.getItem('candidatesRecord'));

    if (getCandidateRecord === null) {
      localStorage.setItem('candidatesRecord', JSON.stringify([]));
    }

  }

  render() {
    const { classes } = this.props;
    return (
      <div className="px-4">
        <Paper className={classes.root} elevation={0}>
          <Typography variant="headline" component="h3" className={classes.title}>
            AWS CCP TryOut – Latihan Soal {new Date().getFullYear()}
          </Typography>
          <Divider className="mt-4 mb-6 border-cctiTosca-300" />
          <Typography variant="body2" component="p" className={classes.text}>
            Selamat datang di latihan soal AWS Certified Cloud Practitioner (AWS CCP). <br />
            Kumpulan soal ini dirancang untuk menguji dan mengasah pemahaman Anda tentang konsep dasar cloud dan layanan AWS. <br />
            Usahakan menjawab setiap soal dengan sungguh-sungguh, karena hasil latihan ini dapat menjadi gambaran kesiapan Anda menghadapi ujian resmi. <br />
            Fokus, pelajari setiap opsi jawaban dengan cermat, dan jadikan sesi ini sebagai kesempatan untuk memperkuat fondasi cloud Anda. <br />Selamat berlatih dan semoga sukses.
          </Typography>
          <div className="mt-8">
            <Button
              component={Link}
              to="/mastering"
              variant="contained"
              color="primary"
              className="ccti-pill-button bg-cctiTosca-500 hover:bg-cctiTosca-600 text-white text-sm font-semibold"
            >
              Menu Mastering Data (Bank Soal)
            </Button>
          </div>
        </Paper>
      </div>
    );
  }
}

Landing.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(Landing);
