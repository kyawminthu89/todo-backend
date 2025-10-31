const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple in-memory database
let todos = [
  { id: 1, task: 'Learn Backend Development', completed: false, createdAt: new Date().toISOString() },
  { id: 2, task: 'Deploy to Railway', completed: true, createdAt: new Date().toISOString() },
  { id: 3, task: 'Connect Flutter App', completed: false, createdAt: new Date().toISOString() }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Todo Backend Server is running!',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to Todo Backend API!',
    endpoints: {
      health: '/health',
      getTodos: 'GET /api/todos',
      createTodo: 'POST /api/todos',
      updateTodo: 'PUT /api/todos/:id',
      deleteTodo: 'DELETE /api/todos/:id'
    }
  });
});

// GET all todos
app.get('/api/todos', (req, res) => {
  try {
    res.json({
      success: true,
      data: todos,
      count: todos.length,
      message: 'Todos retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve todos'
    });
  }
});

// GET single todo by ID
app.get('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        error: 'Todo not found'
      });
    }
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve todo'
    });
  }
});

// CREATE new todo
app.post('/api/todos', (req, res) => {
  try {
    const { task } = req.body;
    
    // Input validation
    if (!task || task.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Task is required and cannot be empty'
      });
    }
    
    const newTodo = {
      id: todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1,
      task: task.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    
    res.status(201).json({
      success: true,
      data: newTodo,
      message: 'Todo created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create todo'
    });
  }
});

// UPDATE todo
app.put('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { task, completed } = req.body;
    
    const todoIndex = todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Todo not found'
      });
    }
    
    // Update fields if provided
    if (task !== undefined) {
      if (task.trim() === '') {
        return res.status(400).json({
          success: false,
          error: 'Task cannot be empty'
        });
      }
      todos[todoIndex].task = task.trim();
    }
    
    if (completed !== undefined) {
      todos[todoIndex].completed = completed;
    }
    
    todos[todoIndex].updatedAt = new Date().toISOString();
    
    res.json({
      success: true,
      data: todos[todoIndex],
      message: 'Todo updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to update todo'
    });
  }
});

// DELETE todo
app.delete('/api/todos/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;
    
    todos = todos.filter(todo => todo.id !== id);
    
    if (todos.length === initialLength) {
      return res.status(404).json({
        success: false,
        error: 'Todo not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Todo deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to delete todo'
    });
  }
});

// TOGGLE todo completion status
app.patch('/api/todos/:id/toggle', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    const todoIndex = todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Todo not found'
      });
    }
    
    // Toggle completion status
    todos[todoIndex].completed = !todos[todoIndex].completed;
    todos[todoIndex].updatedAt = new Date().toISOString();
    
    res.json({
      success: true,
      data: todos[todoIndex],
      message: `Todo marked as ${todos[todoIndex].completed ? 'completed' : 'incomplete'}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to toggle todo'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler - MUST BE LAST
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found - Check the API documentation at /'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Todo Backend Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 API Base: http://localhost:${PORT}/api`);
  console.log(`📍 Documentation: http://localhost:${PORT}/`);
});