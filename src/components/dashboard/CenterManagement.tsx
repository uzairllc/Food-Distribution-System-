import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Building2, Plus, MapPin, Edit, Trash2 } from "lucide-react";

interface DistributionCenter {
  id: string;
  name: string;
  address: string;
  city: string;
  is_active: boolean;
  created_at: string;
}

const CenterManagement = () => {
  const { toast } = useToast();

  const [centers, setCenters] = useState<DistributionCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<DistributionCenter | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    city: "",
  });

  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchCenters = async () => {
    try {
      const { data, error } = await supabase
        .from("distribution_centers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCenters(data || []);
    } catch (err) {
      console.error("Error fetching centers:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.address || !formData.city) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingCenter) {
        const { error } = await supabase
          .from("distribution_centers")
          .update({
            name: formData.name,
            address: formData.address,
            city: formData.city,
          })
          .eq("id", editingCenter.id);

        if (error) throw error;

        toast({
          title: "Center Updated",
          description: "Distribution center has been updated successfully.",
        });
      } else {
        const { error } = await supabase.from("distribution_centers").insert({
          name: formData.name,
          address: formData.address,
          city: formData.city,
        });

        if (error) throw error;

        toast({
          title: "Center Added",
          description: "New distribution center has been added successfully.",
        });
      }

      setDialogOpen(false);
      setEditingCenter(null);
      setFormData({ name: "", address: "", city: "" });
      fetchCenters();
    } catch (err) {
      console.error("Error saving center:", err);
      toast({
        title: "Error",
        description: "Failed to save distribution center.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (center: DistributionCenter) => {
    setEditingCenter(center);
    setFormData({
      name: center.name,
      address: center.address,
      city: center.city,
    });
    setDialogOpen(true);
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("distribution_centers")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: currentStatus ? "Center Deactivated" : "Center Activated",
        description: `Distribution center has been ${currentStatus ? "deactivated" : "activated"}.`,
      });

      fetchCenters();
    } catch (err) {
      console.error("Error toggling center:", err);
      toast({
        title: "Error",
        description: "Failed to update center status.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this center? This action cannot be undone.")) {
      return;
    }

    try {
      const { error } = await supabase.from("distribution_centers").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Center Deleted",
        description: "Distribution center has been deleted.",
      });

      fetchCenters();
    } catch (err) {
      console.error("Error deleting center:", err);
      toast({
        title: "Error",
        description: "Failed to delete center. It may be linked to beneficiaries.",
        variant: "destructive",
      });
    }
  };

  const openNewDialog = () => {
    setEditingCenter(null);
    setFormData({ name: "", address: "", city: "" });
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <Card className="shadow-card">
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">Loading centers...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Distribution Centers</h2>
          <p className="text-sm text-muted-foreground">Manage food distribution locations</p>
        </div>
        <Button onClick={openNewDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Add Center
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {centers.length === 0 ? (
          <Card className="shadow-card md:col-span-2 lg:col-span-3">
            <CardContent className="py-10 text-center">
              <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No distribution centers added yet</p>
              <Button className="mt-4" onClick={openNewDialog}>
                Add Your First Center
              </Button>
            </CardContent>
          </Card>
        ) : (
          centers.map((center) => (
            <Card key={center.id} className={`shadow-card hover:shadow-elevated transition-shadow ${!center.is_active ? "opacity-60" : ""}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{center.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {center.city}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={center.is_active ? "default" : "secondary"}>
                    {center.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{center.address}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={center.is_active}
                      onCheckedChange={() => handleToggleActive(center.id, center.is_active)}
                    />
                    <span className="text-sm text-muted-foreground">
                      {center.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(center)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(center.id)} className="text-destructive hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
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
            <DialogTitle>{editingCenter ? "Edit Center" : "Add New Center"}</DialogTitle>
            <DialogDescription>
              {editingCenter ? "Update distribution center details" : "Add a new food distribution location"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Center Name</Label>
              <Input
                id="name"
                placeholder="e.g., Main Distribution Center"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                placeholder="e.g., Plot 123, Industrial Area"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                placeholder="e.g., Karachi"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingCenter ? "Update Center" : "Add Center"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CenterManagement;
