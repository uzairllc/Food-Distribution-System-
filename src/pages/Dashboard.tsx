import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { DataMigration } from "@/components/dashboard/DataMigration";
import {
  Heart,
  LogOut,
  Users,
  Package,
  Building2,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
} from "lucide-react";
import BeneficiaryList from "@/components/dashboard/BeneficiaryList";
import DistributionTracking from "@/components/dashboard/DistributionTracking";
import CenterManagement from "@/components/dashboard/CenterManagement";

interface DashboardStats {
  totalBeneficiaries: number;
  pendingApprovals: number;
  approvedToday: number;
  distributedToday: number;
}

const Dashboard = () => {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [stats, setStats] = useState<DashboardStats>({
    totalBeneficiaries: 0,
    pendingApprovals: 0,
    approvedToday: 0,
    distributedToday: 0,
  });
  const [searchCnic, setSearchCnic] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && role) {
      fetchStats();
    }
  }, [user, role]);

  const fetchStats = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];

      const [beneficiariesRes, pendingRes, approvedTodayRes, distributedTodayRes] = await Promise.all([
        supabase.from("beneficiaries").select("id", { count: "exact", head: true }),
        supabase.from("beneficiaries").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("beneficiaries").select("id", { count: "exact", head: true }).eq("status", "approved").gte("approved_at", today),
        supabase.from("distributions").select("id", { count: "exact", head: true }).eq("status", "distributed").gte("distributed_at", today),
      ]);

      setStats({
        totalBeneficiaries: beneficiariesRes.count || 0,
        pendingApprovals: pendingRes.count || 0,
        approvedToday: approvedTodayRes.count || 0,
        distributedToday: distributedTodayRes.count || 0,
      });
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary mx-auto mb-4 flex items-center justify-center animate-pulse-soft">
            <Heart className="w-8 h-8 text-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show message if user has no role assigned yet
  if (user && !role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md mx-4">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-warning/20 mx-auto mb-4 flex items-center justify-center">
              <Clock className="w-8 h-8 text-warning" />
            </div>
            <CardTitle>Role Pending</CardTitle>
            <CardDescription>
              Your account has been created but you don't have a role assigned yet. Please contact an administrator to assign your role.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-sm sm:text-base text-foreground truncate">Food Distribution</h1>
                <p className="text-xs text-muted-foreground capitalize">{role}</p>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleSignOut} className="flex-shrink-0">
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
          
          {/* Mobile search bar */}
          <div className="relative mt-3 md:hidden">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by CNIC..."
              value={searchCnic}
              onChange={(e) => setSearchCnic(e.target.value)}
              className="pl-10 w-full"
            />
          </div>
          
          {/* Desktop search bar */}
          <div className="relative hidden md:block md:absolute md:right-24 md:top-1/2 md:-translate-y-1/2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by CNIC..."
              value={searchCnic}
              onChange={(e) => setSearchCnic(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
          <Card className="shadow-card">
            <CardContent className="p-3 sm:pt-6 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-2xl font-bold text-foreground">{stats.totalBeneficiaries}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Registered</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-3 sm:pt-6 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-warning/20 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-warning" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-2xl font-bold text-foreground">{stats.pendingApprovals}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-3 sm:pt-6 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-success/20 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-success" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-2xl font-bold text-foreground">{stats.approvedToday}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">Approved Today</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-3 sm:pt-6 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Package className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-2xl font-bold text-foreground">{stats.distributedToday}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">Distributed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid h-auto">
            <TabsTrigger value="overview" className="gap-1 sm:gap-2 py-2 text-xs sm:text-sm">
              <Users className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Beneficiaries</span>
            </TabsTrigger>
            <TabsTrigger value="distribution" className="gap-1 sm:gap-2 py-2 text-xs sm:text-sm">
              <Truck className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Distribution</span>
            </TabsTrigger>
            {role === "admin" && (
              <TabsTrigger value="centers" className="gap-1 sm:gap-2 py-2 text-xs sm:text-sm">
                <Building2 className="w-4 h-4" />
                <span className="hidden xs:inline sm:inline">Centers</span>
              </TabsTrigger>
            )}
            {role === "admin" && (
              <TabsTrigger value="migration" className="gap-1 sm:gap-2 py-2 text-xs sm:text-sm">
                <Package className="w-4 h-4" />
                <span className="hidden xs:inline sm:inline">Migration</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview">
            <BeneficiaryList searchCnic={searchCnic} onStatsChange={fetchStats} />
          </TabsContent>

          <TabsContent value="distribution">
            <DistributionTracking onStatsChange={fetchStats} />
          </TabsContent>

          {role === "admin" && (
            <TabsContent value="centers">
              <CenterManagement />
            </TabsContent>
          )}

          {role === "admin" && (
            <TabsContent value="migration">
              <DataMigration />
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
