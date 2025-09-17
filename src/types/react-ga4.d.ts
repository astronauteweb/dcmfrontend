declare module 'react-ga4' {
  interface SendParams {
    hitType: string;
    page?: string;
    title?: string;
    [key: string]: any;
  }

  const ReactGA: {
    initialize: (measurementId: string | string[]) => void;
    send: (params: SendParams) => void;
    gtag: (...args: any[]) => void;
  };

  export default ReactGA;
}
