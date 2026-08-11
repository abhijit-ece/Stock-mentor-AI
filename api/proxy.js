module.exports = async (req, res) => {
  // Enable CORS
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://stock-mentor-ai-pkxk.vercel.app');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const backendUrl = process.env.BACKEND_API_URL || process.env.VITE_API_URL;
  if (!backendUrl) {
    res.status(500).json({ 
      error: "Backend API URL is not configured. Please set the BACKEND_API_URL or VITE_API_URL environment variable in your Vercel project settings." 
    });
    return;
  }

  // Get the original path parameter
  const path = req.query.path || '';
  
  // Reconstruct the target backend URL
  const targetUrl = new URL(`/api/${path}`, backendUrl);
  
  // Copy all other query parameters
  Object.keys(req.query).forEach(key => {
    if (key !== 'path') {
      targetUrl.searchParams.append(key, req.query[key]);
    }
  });

  // Prepare proxy request options
  const options = {
    method: req.method,
    headers: {},
  };

  // Copy incoming headers
  Object.keys(req.headers).forEach(key => {
    if (key !== 'host' && key !== 'connection') {
      options.headers[key] = req.headers[key];
    }
  });

  // Handle request body forwarding
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    if (req.body) {
      if (typeof req.body === 'object') {
        options.body = JSON.stringify(req.body);
        if (!options.headers['content-type']) {
          options.headers['content-type'] = 'application/json';
        }
      } else {
        options.body = req.body;
      }
    }
  }

  try {
    // Execute the fetch request to the backend
    const response = await fetch(targetUrl.toString(), options);
    
    // Copy response headers (excluding Access-Control because we handle it at the proxy layer)
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (lowerKey !== 'access-control-allow-origin' && lowerKey !== 'access-control-allow-credentials') {
        res.setHeader(key, value);
      }
    });

    res.status(response.status);

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const json = await response.json();
      res.json(json);
    } else {
      const text = await response.text();
      res.send(text);
    }
  } catch (error) {
    console.error('Vercel API Proxy Error:', error);
    res.status(500).json({ 
      error: 'Backend proxy request failed', 
      details: error.message,
      targetUrl: targetUrl.toString()
    });
  }
};
