import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import AllJobs from "./pages/AllJobs";
import Login from "./pages/Login";
import AddJob from "./pages/AddJob";
import MyPostedJobs from "./pages/MyPostedJobs";
import MyBids from "./pages/MyBids";
import BidRequests from "./pages/BidRequests";
import JobDetail from "./pages/JobDetail";
import Footer from "./components/Footer";
import { Button } from "./components/ui/button";
import { useAuth } from "./context/AuthContext";
import { useNavigate } from "react-router-dom";

const queryClient = new QueryClient();

const AppContent = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<AllJobs />} />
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
      </main>
      <Footer />
    </div>
  );
};

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo Section */}
          <div className="flex items-center gap-8">
            <h1
              className="text-2xl font-bold cursor-pointer bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent"
              onClick={() => navigate("/")}
            >
              SoloSphere
            </h1>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex gap-4">
              <Button variant="ghost" onClick={() => navigate("/")}>
                Home
              </Button>
              <Button variant="ghost" onClick={() => navigate("/jobs")}>
                All Jobs
              </Button>
              {user && (
                <>
                  <Button variant="ghost" onClick={() => navigate("/my-jobs")}>
                    My Jobs
                  </Button>
                  <Button variant="ghost" onClick={() => navigate("/my-bids")}>
                    My Bids
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* User Profile & Actions Section */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                {/* User Avatar & Info */}
                <div className="flex items-center gap-3 group">
                  <div className="hidden md:block text-right">
                    <p className="text-sm font-medium leading-none">
                      {user.name || "User"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {user.email}
                    </p>
                  </div>
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border border-input">
                    {user.picture ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="h-full w-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold">
                        {(user.email?.[0] || "U").toUpperCase()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Separator */}
                <div className="h-8 w-[1px] bg-border mx-2 hidden sm:block"></div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => navigate("/add-job")}>
                    Post Job
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleSignOut}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    Sign Out
                  </Button>
                </div>
              </div>
            ) : (
              // Login Button for Guests
              <Button onClick={() => navigate("/login")}>Sign In</Button>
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
