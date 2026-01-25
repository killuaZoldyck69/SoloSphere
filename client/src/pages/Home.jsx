import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "../lib/axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import { Button } from "../components/ui/button";
import { DollarSign, Briefcase, Clock, Search, ArrowRight } from "lucide-react";
import { Input } from "../components/ui/input";

const categories = [
  "All",
  "Design",
  "Development",
  "Writing",
  "Marketing",
  "Data Entry",
  "Other",
];

const Hero = () => {
  const navigate = useNavigate();

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs", "All"],
    queryFn: async () => {
      const res = await api.get("/jobs");
      return res.data;
    },
  });

  return (
    <div className="relative overflow-hidden bg-background border-b">
      {/* Abstract Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-blue-500/10 opacity-40 animate-pulse-slow" />

      <div className="container relative mx-auto px-4 py-20 md:py-32 flex flex-col items-center text-center">
        {/* Badge */}
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20 mb-6">
          ✨ The #1 Marketplace for Micro-Jobs
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
          Find the Perfect <span className="text-primary">Talent</span>{" "}
          <br className="hidden md:block" />
          for Your Next Project
        </h1>

        {/* Subheading */}
        <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-8 leading-relaxed">
          Connect with expert freelancers for tasks big and small. Post a job in
          minutes or browse thousands of active listings today.
        </p>

        {/* Search / CTA Box */}
        <div className="flex flex-col sm:flex-row w-full max-w-lg gap-3">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="What are you looking for?"
              className="pl-10 h-12 bg-background/80 backdrop-blur border-primary/20 focus-visible:ring-primary"
            />
          </div>
          <Button
            size="lg"
            className="h-12 px-8 font-semibold shadow-lg shadow-primary/20"
            onClick={() => navigate("/add-job")}
          >
            Post a Job
          </Button>
        </div>

        {/* Stats or Social Proof (Optional) */}
        <div className="mt-12 flex items-center justify-center gap-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>{jobs.length}+ Active Jobs</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs", selectedCategory],
    queryFn: async () => {
      const url =
        selectedCategory === "All"
          ? "/jobs"
          : `/jobs?category=${selectedCategory}`;
      const res = await api.get(url);
      return res.data;
    },
  });

  return (
    <div className="min-h-screen bg-background/50">
      <Hero />

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Recent Jobs</h2>
            <p className="text-muted-foreground mt-1">
              Browse the latest opportunities available now.
            </p>
          </div>

          <Tabs
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            className="w-full md:w-auto"
          >
            <TabsList className="h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
              {categories.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="px-4 py-2 rounded-full border border-border bg-background data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all hover:border-primary/50"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <Tabs value={selectedCategory} className="mt-0">
          <TabsContent value={selectedCategory} className="mt-0">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.slice(0, 6).map((job) => (
                  <Card
                    key={job._id}
                    className="group flex flex-col h-full hover:shadow-xl transition-all duration-300 border hover:border-primary/50 bg-card cursor-pointer overflow-hidden"
                    onClick={() => navigate(`/job/${job._id}`)}
                  >
                    <CardHeader className="pb-4 space-y-4 bg-secondary/5">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold flex items-center gap-1.5 border border-primary/10">
                            <Briefcase className="w-3 h-3" />
                            {job.category}
                          </span>
                          <span className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-xs font-medium flex items-center border">
                            {job.status || "Active"}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 bg-background border px-2 py-1 rounded-md">
                          <Clock className="h-3 w-3" />
                          {new Date(
                            job.createdAt || Date.now(),
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                        {job.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col justify-between pt-6">
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-6 leading-relaxed">
                        {job.description}
                      </p>

                      <div className="pt-4 border-t flex items-center justify-between mt-auto">
                        <div>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5">
                            Budget
                          </p>
                          <div className="flex items-center gap-1 text-lg font-bold text-foreground">
                            <DollarSign className="h-4 w-4 text-primary" />
                            {job.budget || job.price}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          className="rounded-full px-5 font-medium shadow-none group-hover:shadow-md transition-all gap-2"
                        >
                          Bid Now <ArrowRight className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Home;
