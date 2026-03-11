// This file intercepts all native fetch calls to automatically attach the JWT token
// This ensures that the generated @workspace/api-client-react hooks work seamlessly.

const setupFetchInterceptor = () => {
  const originalFetch = window.fetch;
  
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const token = localStorage.getItem('gym_token');
    
    // Create new headers object
    const headers = new Headers(init?.headers);
    
    // Only attach token if it exists and we're not explicitly omitting it
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    // Pass the new headers back into the init config
    const newInit = {
      ...init,
      headers
    };
    
    const response = await originalFetch(input, newInit);
    
    // Automatically handle 401 Unauthorized by logging out
    if (response.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('gym_token');
      window.location.href = '/login';
    }
    
    return response;
  };
};

export default setupFetchInterceptor;
