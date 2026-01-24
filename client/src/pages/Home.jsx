import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
// Ensure these paths match your actual folder structure
import api from '../lib/axios'; 
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { DollarSign, Calendar, Briefcase, Clock } from 'lucide-react';

const categories = ['All', 'Design', 'Development', 'Writing', 'Marketing', 'Data Entry', 'Other'];

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const navigate = useNavigate();

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['jobs', selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === 'All' ? '/jobs' : `/jobs?category=${selectedCategory}`;
      const res = await api.get(url);
      return res.data;
    },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          SoloSphere
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Discover the perfect micro-jobs that match your skills and expertise.
        </p>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="h-auto flex-wrap justify-center gap-2 bg-transparent p-0">
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="px-6 py-2 rounded-full border border-border bg-background data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all hover:border-primary/50"
              >
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value={selectedCategory} className="mt-6">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <Card 
                  key={job._id} 
                  className="group flex flex-col h-full hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/20 bg-card cursor-pointer"
                  onClick={() => navigate(`/job/${job._id}`)}
                >
                  <CardHeader className="pb-3 space-y-3">
                    <div className="flex justify-between items-start">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold flex items-center gap-1.5">
                        <Briefcase className="w-3 h-3" />
                        {job.category}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1 bg-secondary/50 px-2 py-1 rounded">
                        <Clock className="h-3 w-3" />
                        {new Date(job.createdAt || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <CardTitle className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                      {job.title}
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="flex-1 flex flex-col justify-between pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-6 leading-relaxed">
                      {job.description}
                    </p>
                    
                    <div className="pt-4 border-t flex items-center justify-between mt-auto">
                      <div>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mb-0.5">Budget</p>
                        <div className="flex items-center gap-1 text-lg font-bold text-foreground">
                          <DollarSign className="h-4 w-4 text-primary" />
                          {job.budget || job.price}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        className="rounded-full px-6 font-medium shadow-none group-hover:shadow-md transition-all"
                      >
                        Bid Now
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
  );
};

export default Home;