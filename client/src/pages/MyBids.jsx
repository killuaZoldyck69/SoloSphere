import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { DollarSign, Clock, CheckCircle, XCircle } from 'lucide-react';

const MyBids = () => {
  const { user } = useAuth();

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ['my-bids', user?.email],
    queryFn: async () => {
      const res = await api.get(`/my-bids/${user.email}`);
      return res.data;
    },
    enabled: !!user?.email,
  });

  if (!user) {
    return <div className="container mx-auto px-4 py-8">Please log in to view your bids.</div>;
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Accepted':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">My Bids</h1>
        <p className="text-muted-foreground">Track your bid status</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : bids.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">You haven't placed any bids yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card key={bid._id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{bid.jobId?.title || 'Job Deleted'}</CardTitle>
                    <CardDescription className="mt-1">
                      {bid.jobId?.category && (
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs mr-2">
                          {bid.jobId.category}
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${getStatusColor(bid.status)}`}>
                        {getStatusIcon(bid.status)}
                        {bid.status}
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1 text-lg font-semibold text-primary">
                    <DollarSign className="h-4 w-4" />
                    {bid.amount}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-2">{bid.message}</p>
                {bid.jobId && (
                  <p className="text-xs text-muted-foreground">
                    Job Budget: ${bid.jobId.budget} • Posted by: {bid.jobId.postedBy}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Bid placed: {new Date(bid.createdAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBids;
