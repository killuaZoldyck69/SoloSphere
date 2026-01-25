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
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import {
  Briefcase,
  DollarSign,
  Clock,
  ArrowRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";

const AllJobs = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["all-jobs", category],
    queryFn: async () => {
      const url =
        category && category !== "All" ? `/jobs?category=${category}` : "/jobs";
      const res = await api.get(url);
      return res.data;
    },
  });

  const filteredJobs = jobs
    .filter((job) => {
      if (!search) return true;
      const searchLower = search.toLowerCase();
      return (
        job.title.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower)
      );
    })
    .sort((a, b) => {
      if (sort === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sort === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (sort === "price-asc") {
        return parseFloat(a.budget) - parseFloat(b.budget);
      } else if (sort === "price-desc") {
        return parseFloat(b.budget) - parseFloat(a.budget);
      }
      return 0;
    });

  const totalPages = Math.ceil(filteredJobs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedJobs = filteredJobs.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSort(e.target.value);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setCategory("");
    setSearch("");
    setSort("newest");
    setCurrentPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-primary">All Jobs</h1>
          <p className="text-muted-foreground mt-1">
            Find your next project from our extensive list
          </p>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-4 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title..."
              value={search}
              onChange={handleSearch}
              className="pl-9"
            />
          </div>

          <div>
            <Select value={category} onChange={handleCategoryChange}>
              <option value="">All Categories</option>
              <option value="Design">Design</option>
              <option value="Development">Development</option>
              <option value="Writing">Writing</option>
              <option value="Marketing">Marketing</option>
              <option value="Data Entry">Data Entry</option>
              <option value="Other">Other</option>
            </Select>
          </div>

          <div>
            <Select value={sort} onChange={handleSortChange}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-desc">Budget: High to Low</option>
              <option value="price-asc">Budget: Low to High</option>
            </Select>
          </div>

          <Button
            variant="outline"
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Reset Filters
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filters
          </p>
          <Button variant="link" onClick={handleReset} className="mt-2">
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {paginatedJobs.map((job) => (
              <Card
                key={job._id}
                className="group flex flex-col h-full hover:shadow-xl transition-all duration-300 border hover:border-primary/50 cursor-pointer overflow-hidden"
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
                        {job.budget}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="rounded-full px-5 font-medium shadow-none group-hover:shadow-md transition-all gap-2"
                    >
                      View <ArrowRight className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2 mx-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className="w-8 h-8 p-0"
                    >
                      {page}
                    </Button>
                  ),
                )}
              </div>
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AllJobs;
