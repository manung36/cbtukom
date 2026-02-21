import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import SubmitDialog from './SubmitDialog';
import Alarm from '@material-ui/icons/Alarm';

const styles = theme => ({
  root: {
    flexGrow: 1,
    marginBottom: 100
  },
  text: {
    flexDirection: "row",
    display: "flex",
    justifyContent: "space-between"
  },
  headline: {
    [theme.breakpoints.between('xs', 'sm')]: {
      fontSize: 18,
      marginLeft: 16
    },
    [theme.breakpoints.between('md', 'lg')]: {
      fontSize: 22,
      marginLeft: 20
    },
    [theme.breakpoints.only('xl')]: {
      fontSize: 16,
      marginLeft: 22
    },
  },
  appBar: {
    background: 'linear-gradient(120deg, #00c1c2, #007879)',
    borderRadius: 18,
    boxShadow: '0 14px 32px rgba(0,0,0,0.18)'
  },
  timeBox: {
    margin: '18px 18px',
    padding: '6px 14px',
    borderRadius: 999,
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.16)'
  }
});

function SimpleAppBar(props) {
  const { classes, examTime, submit } = props;
  return (
    <div className={classes.root}>
      <AppBar position="static" className={classes.appBar} elevation={0}>
        <Toolbar className={classes.text}>
          <Typography className={classes.headline} variant="headline" color="inherit">
            AWS CCP Ujian
          </Typography>
          <div style={{ display: "flex" }}>
            <div className={classes.timeBox}>
              <Alarm />
              <Typography color="inherit">Time: {examTime} </Typography>
            </div>
            <SubmitDialog submit={submit} />
          </div>
        </Toolbar>
      </AppBar>
    </div>
  );
}

SimpleAppBar.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(SimpleAppBar);
