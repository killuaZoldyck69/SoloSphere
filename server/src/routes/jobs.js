import express from 'express';
import Job from '../models/Job.js';
import Bid from '../models/Bid.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/jobs - Create a new job (protected)
router.post('/jobs', authenticate, async (req, res) => {
  try {
    const { title, description, category, budget } = req.body;

    if (!title || !description || !category || !budget) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const job = new Job({
      title,
      description,
      category,
      budget,
      postedBy: req.user.email
    });

    await job.save();
    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Error creating job', error: error.message });
  }
});

// GET /api/jobs - Get all jobs or filter by category
router.get('/jobs', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Error fetching jobs', error: error.message });
  }
});

// GET /api/job/:id - Get single job details
router.get('/job/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Get bids for this job
    const bids = await Bid.find({ jobId: req.params.id }).sort({ createdAt: -1 });

    res.json({ job, bids });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Error fetching job', error: error.message });
  }
});

// GET /api/my-jobs/:email - Get jobs posted by a specific user
router.get('/my-jobs/:email', async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.params.email }).sort({ createdAt: -1 });
    
    // Get bid counts for each job
    const jobsWithBids = await Promise.all(
      jobs.map(async (job) => {
        const bidCount = await Bid.countDocuments({ jobId: job._id });
        return { ...job.toObject(), bidCount };
      })
    );

    res.json(jobsWithBids);
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ message: 'Error fetching jobs', error: error.message });
  }
});

export default router;
