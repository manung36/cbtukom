import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import TextField from '@material-ui/core/TextField';

const styles = theme => ({
  container: {
    display: 'flex',
    flexDirection: 'column',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  textField: {
    marginLeft: theme.spacing.unit,
    marginRight: theme.spacing.unit,
    [theme.breakpoints.between('xs', 'sm')]: {
      width: 300,
    },
    [theme.breakpoints.between('md', 'lg')]: {
      width: 500,
    },
    [theme.breakpoints.only('xl')]: {
      width: 500,
    },
  },
  error: {
    marginTop: theme.spacing.unit * 2,
    color: '#c62828',
    fontSize: 14
  }
});

class TextFields extends React.Component {
  state = {
    name: '',
    nim: '',
    errMessage: false
  }

  handleChange = field => event => {
    this.setState(
      {
        [field]: event.target.value
      },
      () => {
        this.syncCandidate();
      }
    );
  };

  syncCandidate = () => {
    const { name, nim } = this.state;

    if (!name || !nim) {
      this.setState({ errMessage: false });
      this.props.authenticated("false");
      localStorage.removeItem('candidate');
      return;
    }

    const candidate = {
      fullName: name,
      nim
    };

    localStorage.setItem('candidate', JSON.stringify(candidate));
    this.setState({ errMessage: false });
    this.props.authenticated("true");
  }

  render() {
    const { classes } = this.props;
    const { name, nim, errMessage } = this.state;

    return (
      <div>
        <form className={classes.container} noValidate autoComplete="off">
          <TextField
            id="name"
            label="Nama"
            className={classes.textField}
            value={name}
            onChange={this.handleChange('name')}
            margin="normal"
          />
          <TextField
            id="nim"
            label="NIM"
            className={classes.textField}
            value={nim}
            onChange={this.handleChange('nim')}
            margin="normal"
          />
        </form >
        {errMessage === true ? <div className={classes.error}>Silakan isi Nama dan NIM terlebih dahulu.</div> : null}
      </div>
    );
  }
}

TextFields.propTypes = {
  classes: PropTypes.object.isRequired,
  authenticated: PropTypes.func.isRequired
};

export default withStyles(styles)(TextFields);
