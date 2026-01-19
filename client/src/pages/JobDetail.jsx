import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { DollarSign, Calendar, User } from 'lucide-react';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [showBidForm, setShowBidForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const res = await api.get(`/job/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const bidMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/bids', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      setBidAmount('');
      setBidMessage('');
      setShowBidForm(false);
    },
  });

  const handleBidSubmit = (e) => {
    e.preventDefault();
    bidMutation.mutate({
      jobId: id,
      amount: parseFloat(bidAmount),
      message: bidMessage,
    });
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  const { job, bids = [] } = data || {};

  if (!job) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Job not found.</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwner = user?.email === job.postedBy;
  const userBid = bids.find((bid) => bid.bidderEmail === user?.email);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button variant="outline" onClick={() => navigate('/')} className="mb-4">
        ← Back to Jobs
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-3xl mb-2">{job.title}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                  {job.category}
                </span>
                <span className="flex items-center gap-1 text-sm">
                  <User className="h-4 w-4" />
                  {job.postedBy}
                </span>
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 text-3xl font-semibold text-primary">
              <DollarSign className="h-6 w-6" />
              {job.budget}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4 whitespace-pre-wrap">{job.description}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Posted {new Date(job.createdAt).toLocaleDateString()}
            </span>
            <span>Status: {job.status}</span>
          </div>
        </CardContent>
      </Card>

      {!isOwner && user && !userBid && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Place a Bid</CardTitle>
            <CardDescription>Submit your proposal for this job</CardDescription>
          </CardHeader>
          <CardContent>
            {!showBidForm ? (
              <Button onClick={() => setShowBidForm(true)}>Place a Bid</Button>
            ) : (
              <form onSubmit={handleBidSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bidAmount">Your Bid Amount ($)</Label>
                  <Input
                    id="bidAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    required
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bidMessage">Message</Label>
                  <Textarea
                    id="bidMessage"
                    value={bidMessage}
                    onChange={(e) => setBidMessage(e.target.value)}
                    required
                    rows={4}
                    placeholder="Explain why you're the right person for this job..."
                  />
                </div>
                {bidMutation.error && (
                  <p className="text-sm text-destructive">
                    {bidMutation.error.response?.data?.message || 'An error occurred'}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button type="submit" disabled={bidMutation.isPending}>
                    {bidMutation.isPending ? 'Submitting...' : 'Submit Bid'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowBidForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {!isOwner && user && userBid && (
        <Card className="mb-6">
          <CardContent className="py-6">
            <p className="text-muted-foreground">
              You have already placed a bid on this job. Your bid: <strong>${userBid.amount}</strong>
            </p>
          </CardContent>
        </Card>
      )}

      {!user && (
        <Card className="mb-6">
          <CardContent className="py-6 text-center">
            <p className="text-muted-foreground mb-4">Please log in to place a bid</p>
            <Button onClick={() => navigate('/login')}>Log In</Button>
          </CardContent>
        </Card>
      )}

      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle>Bids Received ({bids.length})</CardTitle>
            <CardDescription>Manage bids for this job</CardDescription>
          </CardHeader>
          <CardContent>
            {bids.length === 0 ? (
              <p className="text-muted-foreground">No bids received yet.</p>
            ) : (
              <div className="space-y-4">
                {bids.map((bid) => (
                  <div key={bid._id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{bid.bidderEmail}</p>
                        <p className="text-sm text-muted-foreground">Status: {bid.status}</p>
                      </div>
                      <p className="text-lg font-semibold text-primary">${bid.amount}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">{bid.message}</p>
                  </div>
                ))}
                <Button onClick={() => navigate(`/bid-requests/${id}`)} className="w-full">
                  View All Bids
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default JobDetail;
