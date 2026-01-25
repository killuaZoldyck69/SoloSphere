import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import {
  DollarSign,
  Calendar,
  User,
  Clock,
  Briefcase,
  CheckCircle,
  Mail,
} from "lucide-react";

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [bidAmount, setBidAmount] = useState("");
  const [bidMessage, setBidMessage] = useState("");
  const [showBidForm, setShowBidForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      const res = await api.get(`/job/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const bidMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/bids", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job", id] });
      setBidAmount("");
      setBidMessage("");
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
            <Button onClick={() => navigate("/")} className="mt-4">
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
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="gap-2 pl-0 hover:pl-2 transition-all"
        >
          ← Back to Jobs
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-md overflow-hidden">
            <CardHeader className="bg-secondary/5 pb-8">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-3">
                    {job.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5 bg-background px-3 py-1 rounded-full border">
                      <Calendar className="h-3.5 w-3.5" />
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/10 font-medium">
                      <Briefcase className="h-3.5 w-3.5" />
                      {job.category}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Job Description</h3>
              <div className="prose max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {job.description}
              </div>
            </CardContent>
          </Card>

          {/* Bid Form Section */}
          {!isOwner && user && !userBid && (
            <Card className="border-primary/20 shadow-md">
              <CardHeader>
                <CardTitle>Submit a Proposal</CardTitle>
                <CardDescription>
                  Why are you the best fit for this job?
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!showBidForm ? (
                  <Button
                    onClick={() => setShowBidForm(true)}
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    Place a Bid
                  </Button>
                ) : (
                  <form
                    onSubmit={handleBidSubmit}
                    className="space-y-4 animate-in fade-in slide-in-from-top-2"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="bidAmount">Your Bid Amount ($)</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="bidAmount"
                            type="number"
                            min="0"
                            step="0.01"
                            value={bidAmount}
                            onChange={(e) => setBidAmount(e.target.value)}
                            required
                            placeholder="0.00"
                            className="pl-9"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bidMessage">Cover Letter</Label>
                      <Textarea
                        id="bidMessage"
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        required
                        rows={6}
                        placeholder="Explain your experience and why you're the right person for this job..."
                        className="resize-none"
                      />
                    </div>
                    {bidMutation.error && (
                      <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                        {bidMutation.error.response?.data?.message ||
                          "An error occurred"}
                      </p>
                    )}
                    <div className="flex gap-3 pt-2">
                      <Button type="submit" disabled={bidMutation.isPending}>
                        {bidMutation.isPending
                          ? "Submitting..."
                          : "Submit Proposal"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowBidForm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          {/* User Existing Bid */}
          {!isOwner && user && userBid && (
            <Card className="bg-green-50/50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30">
              <CardContent className="py-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900 dark:text-green-100">
                    Proposal Submitted
                  </h3>
                  <p className="text-green-700 dark:text-green-300 text-sm">
                    You have placed a bid of <strong>${userBid.amount}</strong>{" "}
                    on this job.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Login Prompt */}
          {!user && (
            <Card className="bg-secondary/20 border-dashed">
              <CardContent className="py-8 text-center space-y-4">
                <p className="text-muted-foreground">
                  Sign in to place a bid on this project
                </p>
                <Button onClick={() => navigate("/login")} variant="secondary">
                  Log In to Bid
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Owner View */}
          {isOwner && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Received Bids</span>
                  <span className="text-sm font-normal bg-secondary px-2 py-1 rounded-md">
                    {bids.length} Total
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {bids.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Mail className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No bids received yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bids.slice(0, 3).map((bid) => (
                      <div
                        key={bid._id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/5 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {bid.bidderEmail[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-sm">
                              {bid.bidderEmail}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">
                              {bid.message}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">
                            ${bid.amount}
                          </p>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full ${
                              bid.status === "Pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : bid.status === "Accepted"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {bid.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {bids.length > 3 && (
                      <p className="text-center text-xs text-muted-foreground">
                        And {bids.length - 3} more...
                      </p>
                    )}
                    <Button
                      onClick={() => navigate(`/bid-requests/${id}`)}
                      className="w-full mt-2"
                      variant="outline"
                    >
                      Manage All Bids
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - Right Column */}
        <div className="space-y-6">
          {/* Budget Card */}
          <Card className="bg-primary/5 border-primary/20 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Project Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-4xl font-bold text-primary">
                <DollarSign className="h-8 w-8" />
                {job.budget}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Fixed price</p>
            </CardContent>
          </Card>

          {/* Client Info / Meta */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">About the Client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="overflow-hidden">
                  <p
                    className="font-medium text-sm truncate"
                    title={job.postedBy}
                  >
                    {job.postedBy}
                  </p>
                  <p className="text-xs text-muted-foreground">Job Poster</p>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-4 w-4" /> Category
                  </span>
                  <span className="font-medium">{job.category}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Posted
                  </span>
                  <span className="font-medium">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Status
                  </span>
                  <span className="capitalize font-medium px-2 py-0.5 bg-secondary rounded text-xs">
                    {job.status || "Active"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
