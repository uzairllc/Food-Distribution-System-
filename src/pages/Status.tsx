import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Heart, ArrowLeft, Search, Clock, CheckCircle2, XCircle, Calendar, MapPin, Hash } from "lucide-react";

interface BeneficiaryStatus {
  id: string;
  name: string;
  cnic: string;
  status: "pending" | "approved" | "rejected";
  token_number: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  distribution_center: {
    name: string;
    address: string;
    city: string;
  } | null;
}

const Status = () => {
  const [cnic, setCnic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BeneficiaryStatus | null>(null);
  const [notFound, setNotFound] = useState(false);

  const { toast } = useToast();

  const formatCNIC = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 5) return numbers;
    if (numbers.length <= 12) return `${numbers.slice(0, 5)}-${numbers.slice(5)}`;
    return `${numbers.slice(0, 5)}-${numbers.slice(5, 12)}-${numbers.slice(12, 13)}`;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cnic.length !== 15) {
      toast({
        title: "Invalid CNIC",
        description: "Please enter a valid 13-digit CNIC number.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setNotFound(false);
    setResult(null);

    try {
      const { data, error } = await supabase
        .from("beneficiaries")
        .select(`
          id,
          name,
          cnic,
          status,
          token_number,
          pickup_date,
          pickup_time,
          distribution_centers (
            name,
            address,
            city
          )
        `)
        .eq("cnic", cnic)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setResult({
          ...data,
          distribution_center: data.distribution_centers as BeneficiaryStatus["distribution_center"],
        });
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error("Search error:", err);
      toast({
        title: "Search Failed",
        description: "An error occurred while searching. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="w-6 h-6 text-success" />;
      case "rejected":
        return <XCircle className="w-6 h-6 text-destructive" />;
      default:
        return <Clock className="w-6 h-6 text-warning" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-success text-success-foreground">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge className="bg-warning text-warning-foreground">Pending Review</Badge>;
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <nav className="container mx-auto px-4 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 pb-10">
        <div className="w-full max-w-xl space-y-6">
          <Card className="shadow-elevated animate-scale-in">
            <CardHeader className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary mx-auto mb-4 flex items-center justify-center">
                <Search className="w-8 h-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl">Check Application Status</CardTitle>
              <CardDescription>
                Enter your CNIC number to view your registration status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cnic">CNIC Number</Label>
                  <Input
                    id="cnic"
                    type="text"
                    placeholder="XXXXX-XXXXXXX-X"
                    value={cnic}
                    onChange={(e) => setCnic(formatCNIC(e.target.value))}
                    className="h-12 text-center text-lg tracking-wider"
                    maxLength={15}
                  />
                </div>
                <Button type="submit" className="w-full h-12" disabled={loading}>
                  {loading ? "Searching..." : "Check Status"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {notFound && (
            <Card className="shadow-card animate-slide-up border-destructive/20">
              <CardContent className="pt-6 text-center">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Registration Found</h3>
                <p className="text-muted-foreground mb-4">
                  This CNIC is not registered in our system.
                </p>
                <Link to="/register">
                  <Button>Register Now</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {result && (
            <Card className="shadow-card animate-slide-up">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <CardTitle className="text-lg">{result.name}</CardTitle>
                      <CardDescription>CNIC: {result.cnic}</CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(result.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.status === "approved" && (
                  <>
                    {result.token_number && (
                      <div className="bg-accent rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Hash className="w-5 h-5 text-primary" />
                          <span className="font-medium text-foreground">Token Number</span>
                        </div>
                        <p className="text-2xl font-bold text-primary ml-8">{result.token_number}</p>
                      </div>
                    )}

                    {result.pickup_date && (
                      <div className="bg-secondary rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar className="w-5 h-5 text-primary" />
                          <span className="font-medium text-foreground">Pickup Schedule</span>
                        </div>
                        <p className="text-lg text-foreground ml-8">
                          {new Date(result.pickup_date).toLocaleDateString("en-PK", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                          {result.pickup_time && ` at ${result.pickup_time}`}
                        </p>
                      </div>
                    )}

                    {result.distribution_center && (
                      <div className="bg-muted rounded-xl p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <MapPin className="w-5 h-5 text-primary" />
                          <span className="font-medium text-foreground">Collection Center</span>
                        </div>
                        <div className="ml-8">
                          <p className="text-lg font-medium text-foreground">{result.distribution_center.name}</p>
                          <p className="text-muted-foreground">{result.distribution_center.address}</p>
                          <p className="text-muted-foreground">{result.distribution_center.city}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {result.status === "pending" && (
                  <div className="bg-warning/10 rounded-xl p-4 text-center">
                    <Clock className="w-8 h-8 text-warning mx-auto mb-2" />
                    <p className="text-foreground">
                      Your application is being reviewed. Please check back in 24-48 hours.
                    </p>
                  </div>
                )}

                {result.status === "rejected" && (
                  <div className="bg-destructive/10 rounded-xl p-4 text-center">
                    <XCircle className="w-8 h-8 text-destructive mx-auto mb-2" />
                    <p className="text-foreground">
                      Your application was not approved. Please contact our office for more information.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Status;
