import express from 'express';
import Bid from '../models/Bid.js';
import Job from '../models/Job.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/bids - Place a bid (protected)
router.post('/bids', authenticate, async (req, res) => {
  try {
    const { jobId, amount, message } = req.body;

    if (!jobId || !amount || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user is not the job poster
    if (job.postedBy === req.user.email) {
      return res.status(400).json({ message: 'You cannot bid on your own job' });
    }

    // Check if user already bid on this job
    const existingBid = await Bid.findOne({
      jobId,
      bidderEmail: req.user.email
    });

    if (existingBid) {
      return res.status(400).json({ message: 'You have already placed a bid on this job' });
    }

    const bid = new Bid({
      jobId,
      bidderEmail: req.user.email,
      amount,
      message
    });

    await bid.save();
    res.status(201).json(bid);
  } catch (error) {
    console.error('Create bid error:', error);
    res.status(500).json({ message: 'Error creating bid', error: error.message });
  }
});

// GET /api/my-bids/:email - Get bids made by a user
router.get('/my-bids/:email', async (req, res) => {
  try {
    const bids = await Bid.find({ bidderEmail: req.params.email })
      .populate('jobId', 'title description category budget postedBy status')
      .sort({ createdAt: -1 });

    res.json(bids);
  } catch (error) {
    console.error('Get my bids error:', error);
    res.status(500).json({ message: 'Error fetching bids', error: error.message });
  }
});

// PATCH /api/bid-status/:id - Update bid status (Accept/Reject, protected)
router.patch('/bid-status/:id', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const bidId = req.params.id;

    if (!['Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be Accepted or Rejected' });
    }

    const bid = await Bid.findById(bidId).populate('jobId');

    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    // Check if user is the job poster
    if (bid.jobId.postedBy !== req.user.email) {
      return res.status(403).json({ message: 'You can only update bids on your own jobs' });
    }

    // If accepting a bid, reject all other bids for this job
    if (status === 'Accepted') {
      await Bid.updateMany(
        { jobId: bid.jobId._id, _id: { $ne: bidId } },
        { status: 'Rejected' }
      );
      
      // Update job status
      await Job.findByIdAndUpdate(bid.jobId._id, { status: 'In Progress' });
    }

    bid.status = status;
    await bid.save();

    res.json(bid);
  } catch (error) {
    console.error('Update bid status error:', error);
    res.status(500).json({ message: 'Error updating bid status', error: error.message });
  }
});

export default router;
