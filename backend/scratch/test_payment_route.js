import axios from 'axios';

const test = async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/payments/create-order', {}, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('Response:', response.status);
  } catch (error) {
    console.log('Error Status:', error.response?.status);
    console.log('Error Data:', error.response?.data);
  }
};

test();
