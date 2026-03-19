#!/usr/bin/env node

// Simple WebSocket test client to verify real-time updates
const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:10308/ws');

ws.on('open', function open() {
  console.log('✅ Connected to Lightmin WebSocket');
  
  // Send a ping to test bidirectional communication
  ws.send(JSON.stringify({ type: 'ping' }));
});

ws.on('message', function message(data) {
  try {
    const event = JSON.parse(data);
    console.log(`📡 Event: ${event.type} - Device: ${event.device || 'system'}`);
    
    if (event.type === 'device_state_change') {
      console.log(`   State: ${JSON.stringify(event.data)}`);
    } else if (event.type === 'polling_status') {
      console.log(`   Status: ${event.data.status} - ${event.data.message}`);
    } else if (event.type === 'connection_status') {
      console.log(`   Connection: ${event.data.status} - ${event.data.message}`);
    }
  } catch (error) {
    console.error('Error parsing message:', error);
  }
});

ws.on('error', function error(err) {
  console.error('❌ WebSocket error:', err.message);
});

ws.on('close', function close() {
  console.log('🔌 Connection closed');
});

// Keep the script running for 30 seconds
setTimeout(() => {
  console.log('⏰ Test timeout, closing connection');
  ws.close();
}, 30000);