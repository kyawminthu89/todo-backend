const express = require('express');
const router = express.Router();

// Simple in-memory database (ခုနက server.js ကနေပြောင်းယူထားတာ)
let todos = [
  { id: 1, task: 'Learn Backend Development', completed: false },
  { id: 2, task: 'Deploy to Render.com', completed: false }
];

// GET all todos
router.get('/', (req, res) => {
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
router.get('/:id', (req, res) => {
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
router.post('/', (req, res) => {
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
router.put('/:id', (req, res) => {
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
router.delete('/:id', (req, res) => {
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
router.patch('/:id/toggle', (req, res) => {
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

module.exports = router;