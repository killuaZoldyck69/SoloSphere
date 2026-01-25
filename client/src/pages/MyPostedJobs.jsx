import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../lib/axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DollarSign, MessageSquare, Calendar, Briefcase } from "lucide-react";

const MyPostedJobs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["my-jobs", user?.email],
    queryFn: async () => {
      const res = await api.get(`/my-jobs/${user.email}`);
      return res.data;
    },
    enabled: !!user?.email,
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        Please log in to view your jobs.
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Posted Jobs</h1>
          <p className="text-muted-foreground">Manage your job listings</p>
        </div>
        <Button onClick={() => navigate("/add-job")}>Post New Job</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : jobs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              You haven't posted any jobs yet.
            </p>
            <Button onClick={() => navigate("/add-job")}>
              Post Your First Job
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <Card
              key={job._id}
              className="group hover:shadow-xl transition-all duration-300 border hover:border-primary/50 overflow-hidden flex flex-col h-full"
            >
              <CardHeader className="pb-3 bg-secondary/5">
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1.5">
                    <CardTitle className="text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors">
                      {job.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(job.createdAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-background border rounded-full">
                        <Briefcase className="h-3 w-3" />
                        {job.category}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex-1 flex flex-col">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-6 flex-1">
                  {job.description}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-secondary/10 rounded-lg">
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider mb-1">
                      Budget
                    </p>
                    <div className="flex items-center gap-1 font-bold text-foreground">
                      <DollarSign className="h-3.5 w-3.5 text-primary" />
                      {job.budget}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-wider mb-1">
                      Proposals
                    </p>
                    <div className="flex items-center gap-1 font-bold text-foreground">
                      <MessageSquare className="h-3.5 w-3.5 text-blue-500" />
                      {job.bidCount || 0}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-auto">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate(`/job/${job._id}`)}
                  >
                    Details
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => navigate(`/bid-requests/${job._id}`)}
                    disabled={!job.bidCount}
                  >
                    View Bids
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPostedJobs;
