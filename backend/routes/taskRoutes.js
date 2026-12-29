
const express = require('express');
const router = express.Router();

const Task = require('../models/Task');


// ========================================
// GET ALL TASKS
// ========================================

router.get('/', async (req, res) => {

    try {

        const tasks = await Task.find().sort({
            createdAt: -1
        });

        res.status(200).json(tasks);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


// ========================================
// ADD NEW TASK
// ========================================

router.post('/', async (req, res) => {

    try {

        const {
            title,
            description,
            priority,
            category,
            dueDate
        } = req.body;

        if (!title || !title.trim()) {

            return res.status(400).json({
                message: 'Task title is required'
            });

        }

        const newTask = new Task({

            title: title.trim(),

            description: description || '',

            priority: priority || 'Medium',

            category: category || 'Personal',

            dueDate: dueDate || null

        });

        const savedTask = await newTask.save();

        res.status(201).json(savedTask);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// ========================================
// UPDATE TASK
// ========================================

router.put('/:id', async (req, res) => {

    try {

        const {
            title,
            description,
            priority,
            category,
            dueDate,
            completed
        } = req.body;

        const updateData = {};

        if (title !== undefined) {

            if (!title.trim()) {

                return res.status(400).json({
                    message: 'Task title cannot be empty'
                });

            }

            updateData.title = title.trim();

        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (priority !== undefined) {
            updateData.priority = priority;
        }

        if (category !== undefined) {
            updateData.category = category;
        }

        if (dueDate !== undefined) {
            updateData.dueDate = dueDate || null;
        }

        if (completed !== undefined) {
            updateData.completed = completed;
        }


        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {

            return res.status(404).json({
                message: 'Task not found'
            });

        }

        res.status(200).json(updatedTask);

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// ========================================
// DELETE TASK
// ========================================

router.delete('/:id', async (req, res) => {

    try {

        const deletedTask = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTask) {

            return res.status(404).json({
                message: 'Task not found'
            });

        }

        res.status(200).json({
            message: 'Task deleted successfully'
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


module.exports = router;
