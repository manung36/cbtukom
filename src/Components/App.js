import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import Button from '@material-ui/core/Button';
import Typography from '@material-ui/core/Typography';
import Landing from './welcome/Landing';
import SignIn from './welcome/SignIn';
import { Redirect } from 'react-router-dom';
import './App.css';

const styles = theme => ({
  root: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: theme.spacing.unit * 4
  },
  subContainer: {
    marginBottom: 40,
    width: '100%',
    maxWidth: 960
  },
  backButton: {
    marginRight: theme.spacing.unit
  },
  instructions: {
    marginTop: theme.spacing.unit,
    marginBottom: theme.spacing.unit,
  },
  buttom: {
    flexDirection: "row",
    justifyContent: "center"
  },
  landing: {
    marginBottom: 30
  },
  signIn: {
    marginBottom: 30
  },
  instruct: {
    marginBottom: 30
  }
}); 

function getSteps() {
  return ['Welcome', 'Enter your data'];
}

function getStepContent(stepIndex) {
  switch (stepIndex) {
    case 0:
      return 'Pastikan Anda membaca informasi di atas sebelum melanjutkan.';
    case 1:
      return 'Masukkan Nama dan NIM Anda untuk memulai latihan soal.';
    default:
      return '';
  }
}

class App extends React.Component {
  state = {
    activeStep: 0,
    hasCandidate: false,
    authenticated: false
  };

  componentWillMount() {
    localStorage.setItem('regNo', '');
    localStorage.setItem('programType', '');
  }

  handleNext = () => {
    const { activeStep } = this.state;
    this.setState({
      activeStep: activeStep + 1,
    });
  };

  handleStartTest = () => {
    const timestamp = new Date().toISOString();
    localStorage.setItem('testStartedAt', timestamp);
    this.setState({ hasCandidate: true });
  };

  handleBack = () => {
    const { activeStep } = this.state;
    this.setState({
      activeStep: activeStep - 1,
    });
  };

  authenticated = (response) => {
    if (response === "true") {
      this.setState({
        authenticated: true
      })
      localStorage.setItem('authenticated', 'true');

    } else if (response === "false") {

      this.setState({
        authenticated: false
      })
      localStorage.removeItem('authenticated');
    }
  }


  render() {
    const { classes } = this.props;
    const steps = getSteps();
    const { activeStep } = this.state;

    return (
      <div className={classes.root}>
        {this.state.hasCandidate === true ? <Redirect to="/test" /> : null}
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map(label => {
            return (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            );
          })}
        </Stepper>
        <div className={classes.subContainer}>
          {this.state.activeStep === 0 ? (
            <div className={classes.landing}>
              <Landing />
              <center>
                <Typography className={classes.instructions}>{getStepContent(activeStep)}</Typography>
                <div>
                  <Button
                    disabled={activeStep === 0}
                    onClick={this.handleBack}
                    className={`${classes.backButton} ccti-pill-button`}
                  >
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={this.handleNext}
                    className="ccti-pill-button"
                  >
                    Next
                  </Button>
                </div>
              </center>
            </div>
          ) : this.state.activeStep === 1 ? (
            <div className={classes.signIn}>
              <SignIn authenticated={(response) => this.authenticated(response)} />
              <center>
                <Typography className={classes.instructions}>{getStepContent(activeStep)}</Typography>
                <div>
                  <Button
                    disabled={activeStep === 0}
                    onClick={this.handleBack}
                    className={`${classes.backButton} ccti-pill-button`}
                  >
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={!this.state.authenticated}
                    onClick={this.handleStartTest}
                    className="ccti-pill-button"
                  >
                    Start Test
                  </Button>
                </div>
              </center>
            </div>
          ) : null
          }
        </div>
      </div>
    );
  }
}

App.propTypes = {
  classes: PropTypes.object,
};

export default withStyles(styles)(App);
