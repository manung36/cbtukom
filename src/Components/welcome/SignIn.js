import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import Paper from '@material-ui/core/Paper';
import Typography from '@material-ui/core/Typography';
import Divider from '@material-ui/core/Divider';
import SignInForm from '../form/SignInForm';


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
  text: {
    margin: 10
  }
});


class Register extends React.Component {

  render() {
    const { classes, authenticated } = this.props;

    return (
      <div className="px-4">
        <Paper className={classes.root} elevation={0}>
          <Typography variant="headline" component="h3" className="font-bold tracking-wide text-cctiTosca-800">
            ENTER YOUR DATA
          </Typography>
          <Divider className="mt-4 mb-6 border-cctiTosca-300" />
          <SignInForm authenticated={authenticated} />
        </Paper>
      </div>
    );

  }

}

Register.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(Register);
