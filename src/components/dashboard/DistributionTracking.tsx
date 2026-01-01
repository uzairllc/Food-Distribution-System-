import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, Package, CheckCircle2, XCircle, User, Calendar, MapPin, Hash, CreditCard } from "lucide-react";

interface BeneficiaryResult {
  id: string;
  cnic: string;
  name: string;
  phone: string;
  family_members: number;
  status: "pending" | "approved" | "rejected";
  token_number: string | null;
  pickup_date: string | null;
  distribution_center_id: string | null;
  distribution_centers: {
    name: string;
    address: string;
    city: string;
  } | null;
}

interface Distribution {
  id: string;
  status: "scheduled" | "distributed" | "missed";
  scheduled_date: string;
  distributed_at: string | null;
}

interface Props {
  onStatsChange: () => void;
}

const DistributionTracking = ({ onStatsChange }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [searchCnic, setSearchCnic] = useState("");
  const [loading, setLoading] = useState(false);
  const [beneficiary, setBeneficiary] = useState<BeneficiaryResult | null>(null);
  const [distribution, setDistribution] = useState<Distribution | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [distributing, setDistributing] = useState(false);

  const formatCNIC = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 5) return numbers;
    if (numbers.length <= 12) return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 12)}-${numbers.slice(12, 13)}`;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (searchCnic.length !== 15) {
      toast({
        title: "Invalid CNIC",
        description: "Please enter a valid 13-digit CNIC number.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setNotFound(false);
    setBeneficiary(null);
    setDistribution(null);

    try {
      const { data: beneficiaryData, error: beneficiaryError } = await supabase
        .from("beneficiaries")
        .select(`
          id,
          cnic,
          name,
          phone,
          family_members,
          status,
          token_number,
          pickup_date,
          distribution_center_id,
          distribution_centers (
            name,
            address,
            city
          )
        `)
        .eq("cnic", searchCnic)
        .maybeSingle();

      if (beneficiaryError) throw beneficiaryError;

      if (beneficiaryData) {
        setBeneficiary({
          ...beneficiaryData,
          distribution_centers: beneficiaryData.distribution_centers as BeneficiaryResult["distribution_centers"],
        });

        if (beneficiaryData.status === "approved") {
          const { data: distData, error: distError } = await supabase
            .from("distributions")
            .select("*")
            .eq("beneficiary_id", beneficiaryData.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (!distError && distData) {
            setDistribution(distData);
          }
        }
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error("Search error:", err);
      toast({
        title: "Search Failed",
        description: "An error occurred while searching.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDistributed = async () => {
    if (!distribution || !beneficiary) return;

    setDistributing(true);

    try {
      const { error } = await supabase
        .from("distributions")
        .update({
          status: "distributed",
          distributed_at: new Date().toISOString(),
          distributed_by: user?.id,
        })
        .eq("id", distribution.id);

      if (error) throw error;

      toast({
        title: "Distribution Recorded",
        description: `Food package marked as distributed to ${beneficiary.name}.`,
      });

      setDistribution({ ...distribution, status: "distributed", distributed_at: new Date().toISOString() });
      onStatsChange();
    } catch (err) {
      console.error("Distribution error:", err);
      toast({
        title: "Error",
        description: "Failed to record distribution.",
        variant: "destructive",
      });
    } finally {
      setDistributing(false);
    }
  };

  const clearSearch = () => {
    setSearchCnic("");
    setBeneficiary(null);
    setDistribution(null);
    setNotFound(false);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            Distribution Tracking
          </CardTitle>
          <CardDescription>
            Search beneficiary by CNIC and mark food package as distributed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="cnic" className="sr-only">CNIC Number</Label>
              <div className="relative">
                <CreditCard className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="cnic"
                  type="text"
                  placeholder="Enter CNIC: XXXXX-XXXXXXX-X"
                  value={searchCnic}
                  onChange={(e) => setSearchCnic(formatCNIC(e.target.value))}
                  className="h-12 pl-10 text-lg tracking-wider"
                  maxLength={15}
                />
              </div>
            </div>
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Button>
            {beneficiary && (
              <Button type="button" variant="outline" size="lg" onClick={clearSearch}>
                Clear
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {notFound && (
        <Card className="shadow-card border-destructive/20 animate-slide-up">
          <CardContent className="py-10 text-center">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Beneficiary Not Found</h3>
            <p className="text-muted-foreground">
              No beneficiary found with CNIC: {searchCnic}
            </p>
          </CardContent>
        </Card>
      )}

      {beneficiary && (
        <Card className="shadow-card animate-slide-up">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-accent flex items-center justify-center">
                  <User className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">{beneficiary.name}</CardTitle>
                  <CardDescription>CNIC: {beneficiary.cnic}</CardDescription>
                </div>
              </div>
              {beneficiary.status === "approved" ? (
                <Badge className="bg-success text-success-foreground">Approved</Badge>
              ) : beneficiary.status === "rejected" ? (
                <Badge variant="destructive">Rejected</Badge>
              ) : (
                <Badge className="bg-warning text-warning-foreground">Pending</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-secondary rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-1">Phone</p>
                <p className="font-medium text-foreground">{beneficiary.phone}</p>
              </div>
              <div className="bg-secondary rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-1">Family Members</p>
                <p className="font-medium text-foreground">{beneficiary.family_members}</p>
              </div>
              <div className="bg-secondary rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-1">Token Number</p>
                <p className="font-medium text-primary">{beneficiary.token_number || "Not assigned"}</p>
              </div>
            </div>

            {beneficiary.status === "approved" && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  {beneficiary.pickup_date && (
                    <div className="bg-accent rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-primary" />
                        <p className="text-sm font-medium text-foreground">Pickup Date</p>
                      </div>
                      <p className="text-foreground">
                        {new Date(beneficiary.pickup_date).toLocaleDateString("en-PK", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  )}
                  {beneficiary.distribution_centers && (
                    <div className="bg-accent rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <p className="text-sm font-medium text-foreground">Distribution Center</p>
                      </div>
                      <p className="text-foreground">{beneficiary.distribution_centers.name}</p>
                      <p className="text-sm text-muted-foreground">{beneficiary.distribution_centers.city}</p>
                    </div>
                  )}
                </div>

                {distribution && (
                  <div className={`rounded-xl p-6 text-center ${distribution.status === "distributed" ? "bg-success/10" : "bg-primary/10"}`}>
                    {distribution.status === "distributed" ? (
                      <>
                        <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-foreground mb-1">Already Distributed</h3>
                        <p className="text-muted-foreground">
                          Distributed on{" "}
                          {new Date(distribution.distributed_at!).toLocaleString("en-PK", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                      </>
                    ) : (
                      <>
                        <Package className="w-12 h-12 text-primary mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-foreground mb-3">Ready for Distribution</h3>
                        <Button
                          size="lg"
                          variant="success"
                          onClick={handleMarkDistributed}
                          disabled={distributing}
                        >
                          <CheckCircle2 className="w-5 h-5 mr-2" />
                          {distributing ? "Recording..." : "Mark as Distributed"}
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </>
            )}

            {beneficiary.status === "pending" && (
              <div className="bg-warning/10 rounded-xl p-6 text-center">
                <Package className="w-12 h-12 text-warning mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-foreground mb-1">Pending Approval</h3>
                <p className="text-muted-foreground">
                  This beneficiary's application is still under review.
                </p>
              </div>
            )}

            {beneficiary.status === "rejected" && (
              <div className="bg-destructive/10 rounded-xl p-6 text-center">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-foreground mb-1">Application Rejected</h3>
                <p className="text-muted-foreground">
                  This beneficiary is not eligible for food distribution.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DistributionTracking;
