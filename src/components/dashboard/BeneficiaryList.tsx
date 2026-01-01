import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Clock, Eye, Calendar, Building2, Search, Filter, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface Beneficiary {
  id: string;
  cnic: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  family_members: number;
  income_level: "very_low" | "low" | "middle";
  status: "pending" | "approved" | "rejected";
  is_active: boolean;
  token_number: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  distribution_center_id: string | null;
  created_at: string;
}

interface DistributionCenter {
  id: string;
  name: string;
  city: string;
}

interface Props {
  searchCnic: string;
  onStatsChange: () => void;
}

const BeneficiaryList = ({ searchCnic, onStatsChange }: Props) => {
  const { role, user } = useAuth();
  const { toast } = useToast();

  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [centers, setCenters] = useState<DistributionCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [scheduleData, setScheduleData] = useState({
    pickupDate: "",
    pickupTime: "",
    centerId: "",
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!searchCnic) {
      fetchBeneficiaries();
    }
    fetchCenters();
  }, [statusFilter]);

  useEffect(() => {
    if (searchCnic) {
      const filtered = beneficiaries.filter((b) => b.cnic.includes(searchCnic));
      setBeneficiaries(filtered);
    } else {
      fetchBeneficiaries();
    }
  }, [searchCnic]);

  const fetchBeneficiaries = async () => {
    try {
      let query = supabase.from("beneficiaries").select("*").order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter as "pending" | "approved" | "rejected");
      }

      const { data, error } = await query;

      if (error) throw error;
      setBeneficiaries(data || []);
    } catch (err) {
      console.error("Error fetching beneficiaries:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCenters = async () => {
    try {
      const { data, error } = await supabase
        .from("distribution_centers")
        .select("id, name, city")
        .eq("is_active", true);

      if (error) throw error;
      setCenters(data || []);
    } catch (err) {
      console.error("Error fetching centers:", err);
    }
  };

  const handleApprove = async (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setDialogOpen(true);
  };

  const handleReject = async (id: string) => {
    try {
      const { error } = await supabase
        .from("beneficiaries")
        .update({
          status: "rejected",
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Application Rejected",
        description: "The beneficiary application has been rejected.",
      });

      fetchBeneficiaries();
      onStatsChange();
    } catch (err) {
      console.error("Error rejecting:", err);
      toast({
        title: "Error",
        description: "Failed to reject application.",
        variant: "destructive",
      });
    }
  };

  const handleScheduleApproval = async () => {
    if (!selectedBeneficiary || !scheduleData.pickupDate || !scheduleData.centerId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      const tokenNumber = `TKN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

      const { error: updateError } = await supabase
        .from("beneficiaries")
        .update({
          status: "approved",
          token_number: tokenNumber,
          pickup_date: scheduleData.pickupDate,
          pickup_time: scheduleData.pickupTime || null,
          distribution_center_id: scheduleData.centerId,
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq("id", selectedBeneficiary.id);

      if (updateError) throw updateError;

      const { error: distError } = await supabase.from("distributions").insert({
        beneficiary_id: selectedBeneficiary.id,
        distribution_center_id: scheduleData.centerId,
        scheduled_date: scheduleData.pickupDate,
        status: "scheduled",
      });

      if (distError) throw distError;

      toast({
        title: "Application Approved",
        description: `Token ${tokenNumber} has been assigned.`,
      });

      setDialogOpen(false);
      setSelectedBeneficiary(null);
      setScheduleData({ pickupDate: "", pickupTime: "", centerId: "" });
      fetchBeneficiaries();
      onStatsChange();
    } catch (err) {
      console.error("Error approving:", err);
      toast({
        title: "Error",
        description: "Failed to approve application.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-success text-success-foreground">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>;
    }
  };

  const getIncomeBadge = (level: string) => {
    switch (level) {
      case "very_low":
        return <Badge variant="outline" className="border-destructive text-destructive">Very Low</Badge>;
      case "low":
        return <Badge variant="outline" className="border-warning text-warning">Low</Badge>;
      default:
        return <Badge variant="outline">Middle</Badge>;
    }
  };

  const handleDelete = async (id: string, cnic: string) => {
    try {
      const { error } = await supabase.from("beneficiaries").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Beneficiary Deleted",
        description: `CNIC ${cnic} has been removed from the system.`,
      });

      fetchBeneficiaries();
      onStatsChange();
    } catch (err) {
      console.error("Error deleting:", err);
      toast({
        title: "Error",
        description: "Failed to delete beneficiary.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Card className="shadow-card">
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">Loading beneficiaries...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-muted-foreground">{beneficiaries.length} beneficiaries found</p>
      </div>

      <div className="grid gap-4">
        {beneficiaries.length === 0 ? (
          <Card className="shadow-card">
            <CardContent className="py-10 text-center">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No beneficiaries found</p>
            </CardContent>
          </Card>
        ) : (
          beneficiaries.map((beneficiary) => (
            <Card key={beneficiary.id} className="shadow-card hover:shadow-elevated transition-shadow">
              <CardContent className="p-3 sm:py-4 sm:px-6">
                <div className="flex flex-col gap-3">
                  {/* Mobile: Stack layout, Desktop: Grid */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Name</p>
                      <p className="font-medium text-sm sm:text-base text-foreground truncate">{beneficiary.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{beneficiary.cnic}</p>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Contact</p>
                      <p className="font-medium text-sm sm:text-base text-foreground">{beneficiary.phone}</p>
                      <p className="text-xs text-muted-foreground">{beneficiary.city}</p>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Family / Income</p>
                      <p className="font-medium text-sm sm:text-base text-foreground">{beneficiary.family_members} members</p>
                      <div className="mt-1">{getIncomeBadge(beneficiary.income_level)}</div>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-muted-foreground">Status</p>
                      <div className="mt-1">{getStatusBadge(beneficiary.status)}</div>
                      {beneficiary.token_number && (
                        <p className="text-xs text-primary font-medium mt-1 truncate">{beneficiary.token_number}</p>
                      )}
                    </div>
                  </div>

                  {/* Action buttons - full width on mobile */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                    {beneficiary.status === "pending" && role === "admin" && (
                      <>
                        <Button size="sm" variant="success" onClick={() => handleApprove(beneficiary)} className="flex-1 sm:flex-none">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          <span className="hidden xs:inline">Approve</span>
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleReject(beneficiary.id)} className="flex-1 sm:flex-none">
                          <XCircle className="w-4 h-4 mr-1" />
                          <span className="hidden xs:inline">Reject</span>
                        </Button>
                      </>
                    )}
                    {role === "admin" && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Beneficiary</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {beneficiary.name} (CNIC: {beneficiary.cnic})? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(beneficiary.id, beneficiary.cnic)}
                              className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Food Pickup</DialogTitle>
            <DialogDescription>
              Assign a pickup date, time, and distribution center for {selectedBeneficiary?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="pickupDate" className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                Pickup Date
              </Label>
              <Input
                id="pickupDate"
                type="date"
                value={scheduleData.pickupDate}
                onChange={(e) => setScheduleData({ ...scheduleData, pickupDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pickupTime" className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Pickup Time (Optional)
              </Label>
              <Input
                id="pickupTime"
                type="time"
                value={scheduleData.pickupTime}
                onChange={(e) => setScheduleData({ ...scheduleData, pickupTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="center" className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Distribution Center
              </Label>
              <Select
                value={scheduleData.centerId}
                onValueChange={(value) => setScheduleData({ ...scheduleData, centerId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a center" />
                </SelectTrigger>
                <SelectContent>
                  {centers.map((center) => (
                    <SelectItem key={center.id} value={center.id}>
                      {center.name} - {center.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleScheduleApproval}>Approve & Schedule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BeneficiaryList;
