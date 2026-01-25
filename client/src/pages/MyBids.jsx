import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  Calendar,
} from "lucide-react";

const MyBids = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ["my-bids", user?.email],
    queryFn: async () => {
      const res = await api.get(`/my-bids/${user.email}`);
      return res.data;
    },
    enabled: !!user?.email,
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        Please log in to view your bids.
      </div>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "Accepted":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "Rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-800 border-green-200";
      case "Rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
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
            <p className="text-muted-foreground">
              You haven't placed any bids yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card
              key={bid._id}
              className="group hover:shadow-md transition-all duration-300 border hover:border-primary/50"
            >
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
                  {/* Left Section: Job Info & Status */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${getStatusColor(bid.status)} flex items-center gap-1 w-fit`}
                      >
                        {getStatusIcon(bid.status)}
                        {bid.status}
                      </span>
                      {bid.jobId?.category && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          {bid.jobId.category}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(bid.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors mb-1">
                        {bid.jobId?.title || "Job Deleted"}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        <span className="font-medium text-foreground/80">
                          Cover Letter:{" "}
                        </span>
                        {bid.message}
                      </p>
                    </div>
                  </div>

                  {/* Right Section: Amounts & Action */}
                  <div className="flex flex-row md:flex-col items-center md:items-end gap-4 md:gap-2 border-t md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0 min-w-[140px]">
                    <div className="flex items-center gap-4 md:gap-1 md:flex-col md:items-end">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-muted-foreground uppercase font-bold">
                          Bid:
                        </span>
                        <span className="font-bold text-primary text-lg flex items-center">
                          <DollarSign className="h-4 w-4" />
                          {bid.amount}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-muted-foreground">
                          Budget:
                        </span>
                        <span className="text-sm font-medium text-muted-foreground flex items-center">
                          <DollarSign className="h-3 w-3" />
                          {bid.jobId?.budget || "N/A"}
                        </span>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant={bid.jobId ? "outline" : "ghost"}
                      disabled={!bid.jobId}
                      onClick={() =>
                        bid.jobId && navigate(`/job/${bid.jobId._id}`)
                      }
                      className="ml-auto md:ml-0 h-8"
                    >
                      {bid.jobId ? "View Job" : "Unavailable"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBids;
