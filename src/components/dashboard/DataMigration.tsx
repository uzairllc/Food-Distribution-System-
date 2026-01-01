import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Database, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface MigrationResult {
  success: boolean;
  message: string;
  totalMigrated: number;
  details: Record<string, { migrated: number; errors: string[] }>;
}

export const DataMigration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<MigrationResult | null>(null);
  const [selectedTables, setSelectedTables] = useState<string[]>([
    'beneficiaries',
    'distribution_centers',
    'distributions'
  ]);
  const { toast } = useToast();

  const tables = [
    { id: 'beneficiaries', label: 'Beneficiaries', description: 'All registered beneficiaries' },
    { id: 'distribution_centers', label: 'Distribution Centers', description: 'Food distribution centers' },
    { id: 'distributions', label: 'Distributions', description: 'Distribution records' },
  ];

  const toggleTable = (tableId: string) => {
    setSelectedTables(prev =>
      prev.includes(tableId)
        ? prev.filter(t => t !== tableId)
        : [...prev, tableId]
    );
  };

  const handleMigration = async () => {
    if (selectedTables.length === 0) {
      toast({
        title: "No tables selected",
        description: "Please select at least one table to migrate.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('migrate-to-mongodb', {
        body: { tables: selectedTables }
      });

      if (error) throw error;

      setResult(data);
      toast({
        title: "Migration Complete",
        description: `Successfully migrated ${data.totalMigrated} records to MongoDB.`,
      });
    } catch (error) {
      console.error('Migration error:', error);
      toast({
        title: "Migration Failed",
        description: error instanceof Error ? error.message : "An error occurred during migration.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Data Migration to MongoDB
        </CardTitle>
        <CardDescription>
          Migrate your existing data from the current database to MongoDB
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h4 className="text-sm font-medium">Select tables to migrate:</h4>
          {tables.map((table) => (
            <div key={table.id} className="flex items-start space-x-3">
              <Checkbox
                id={table.id}
                checked={selectedTables.includes(table.id)}
                onCheckedChange={() => toggleTable(table.id)}
                disabled={isLoading}
              />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor={table.id}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  {table.label}
                </label>
                <p className="text-xs text-muted-foreground">
                  {table.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Button
          onClick={handleMigration}
          disabled={isLoading || selectedTables.length === 0}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Migrating...
            </>
          ) : (
            <>
              <Database className="mr-2 h-4 w-4" />
              Start Migration
            </>
          )}
        </Button>

        {result && (
          <div className="mt-4 p-4 rounded-lg bg-muted">
            <div className="flex items-center gap-2 mb-3">
              {result.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-destructive" />
              )}
              <span className="font-medium">
                {result.success ? 'Migration Successful' : 'Migration Completed with Errors'}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Total records migrated: <strong>{result.totalMigrated}</strong>
            </p>
            <div className="space-y-2">
              {Object.entries(result.details).map(([table, info]) => (
                <div key={table} className="text-sm">
                  <span className="font-medium">{table}:</span>{' '}
                  <span className="text-muted-foreground">
                    {info.migrated} records migrated
                    {info.errors.length > 0 && (
                      <span className="text-destructive"> ({info.errors.length} errors)</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
