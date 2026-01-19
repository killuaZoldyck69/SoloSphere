import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { DollarSign, CheckCircle, XCircle } from 'lucide-react';

const BidRequests = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const res = await api.get(`/job/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const updateBidMutation = useMutation({
    mutationFn: async ({ bidId, status }) => {
      const res = await api.patch(`/bid-status/${bidId}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job', id] });
      queryClient.invalidateQueries({ queryKey: ['my-jobs'] });
    },
  });

  const handleBidStatus = (bidId, status) => {
    updateBidMutation.mutate({ bidId, status });
  };

  if (!user) {
    return <div className="container mx-auto px-4 py-8">Please log in to view bid requests.</div>;
  }

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  const { job, bids = [] } = data || {};

  if (!job || job.postedBy !== user.email) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">You don't have permission to view this page.</p>
            <Button onClick={() => navigate('/my-jobs')} className="mt-4">
              Go to My Jobs
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <Button variant="outline" onClick={() => navigate('/my-jobs')} className="mb-4">
          ← Back to My Jobs
        </Button>
        <h1 className="text-4xl font-bold mb-2">Bid Requests</h1>
        <p className="text-muted-foreground">{job.title}</p>
      </div>

      {bids.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No bids received yet for this job.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card key={bid._id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      {bid.bidderEmail}
                      {bid.status === 'Accepted' && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Accepted
                        </span>
                      )}
                      {bid.status === 'Rejected' && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          Rejected
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Bid Amount: <span className="font-semibold text-primary">${bid.amount}</span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1 text-2xl font-semibold text-primary">
                    <DollarSign className="h-5 w-5" />
                    {bid.amount}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{bid.message}</p>
                {bid.status === 'Pending' && (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleBidStatus(bid._id, 'Accepted')}
                      disabled={updateBidMutation.isPending}
                      className="flex-1"
                    >
                      Accept Bid
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleBidStatus(bid._id, 'Rejected')}
                      disabled={updateBidMutation.isPending}
                      className="flex-1"
                    >
                      Reject Bid
                    </Button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-4">
                  Received: {new Date(bid.createdAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default BidRequests;
