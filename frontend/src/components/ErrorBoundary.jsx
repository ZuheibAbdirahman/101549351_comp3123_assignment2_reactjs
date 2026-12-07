import { Component } from 'react';
import { Alert, Button, Container } from 'react-bootstrap';

// Class component: catches rendering errors so the whole app never shows a blank page
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container className="py-5">
          <Alert variant="danger">
            <Alert.Heading>Something went wrong</Alert.Heading>
            <p>An unexpected error happened. Please reload the page.</p>
            <Button variant="outline-danger" onClick={() => window.location.assign('/employees')}>
              Reload
            </Button>
          </Alert>
        </Container>
      );
    }
    return this.props.children;
  }
}
