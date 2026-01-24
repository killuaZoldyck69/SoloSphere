import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import AddJob from './pages/AddJob';
import MyPostedJobs from './pages/MyPostedJobs';
import MyBids from './pages/MyBids';
import BidRequests from './pages/BidRequests';
import JobDetail from './pages/JobDetail';
import Footer from './components/Footer';
import { Button } from './components/ui/button';
import { useAuth } from './context/AuthContext';
import { useNavigate } from 'react-router-dom';

const queryClient = new QueryClient();

const AppContent = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/add-job"
          element={
            <ProtectedRoute>
              <AddJob />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-jobs"
          element={
            <ProtectedRoute>
              <MyPostedJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bids"
          element={
            <ProtectedRoute>
              <MyBids />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bid-requests/:id"
          element={
            <ProtectedRoute>
              <BidRequests />
            </ProtectedRoute>
          }
        />
        <Route path="/job/:id" element={<JobDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
};

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold cursor-pointer" onClick={() => navigate('/')}>
              SoloSphere
            </h1>
            <div className="hidden md:flex gap-4">
              <Button variant="ghost" onClick={() => navigate('/')}>
                Home
              </Button>
              {user && (
                <>
                  <Button variant="ghost" onClick={() => navigate('/add-job')}>
                    Post Job
                  </Button>
                  <Button variant="ghost" onClick={() => navigate('/my-jobs')}>
                    My Jobs
                  </Button>
                  <Button variant="ghost" onClick={() => navigate('/my-bids')}>
                    My Bids
                  </Button>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground">{user.email}</span>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate('/login')}>Sign In</Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
