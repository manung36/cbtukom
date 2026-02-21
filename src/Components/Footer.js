import React from 'react';
import Typography from '@material-ui/core/Typography';
import { withStyles } from '@material-ui/core/styles';

const styles = {
  root: {
    clear: 'both',
    display: 'flex',
    flexDirection: 'row',
    textAlign: 'center',
    justifyContent: 'center',
    padding: '16px 0',
    background: 'linear-gradient(90deg, rgba(0,193,194,0.05), rgba(0,120,121,0.08))',
    marginTop: 'auto',
    width: '100%'
  }
};

function Footer(props) {
  const { classes } = props;

  return (
    <div className={classes.root}>
      <Typography gutterBottom className="text-sm text-slate-700">
        Copyright &copy;{new Date().getFullYear()}
      </Typography>
    </div>
  );
}

export default withStyles(styles)(Footer);
