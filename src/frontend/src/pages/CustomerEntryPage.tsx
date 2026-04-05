import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Save, UserPlus, X } from "lucide-react";
import { motion } from "motion/react";
import type React from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useAddOrUpdateCustomer } from "../hooks/useQueries";
import { GH_RGA_OPTIONS, type GhRgaOption } from "../types/customer";
import type { CustomerData } from "../types/customer";

interface CustomerEntryPageProps {
  editData?: CustomerData | null;
  onDone?: () => void;
  onCancel?: () => void;
}

export default function CustomerEntryPage({
  editData,
  onDone,
  onCancel,
}: CustomerEntryPageProps) {
  const { userMobile } = useAuth();
  const mutation = useAddOrUpdateCustomer();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [tag, setTag] = useState("");
  const [ghRga, setGhRga] = useState<GhRgaOption | "">("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = !!editData;

  useEffect(() => {
    if (editData) {
      setName(editData.name);
      setMobile(editData.mobile);
      setTag(editData.tag);
      setGhRga(editData.ghRga as GhRgaOption | "");
      setAddress(editData.address);
    } else {
      setName("");
      setMobile("");
      setTag("");
      setGhRga("");
      setAddress("");
    }
    setErrors({});
  }, [editData]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Customer name is required.";
    if (!mobile.trim()) e.mobile = "Mobile number is required.";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const data: CustomerData = {
      name: name.trim(),
      mobile: mobile.trim(),
      tag: tag.trim(),
      ghRga,
      address: address.trim(),
      ownerMobile: userMobile ?? "",
    };

    try {
      await mutation.mutateAsync(data);
      toast.success(isEditing ? "Customer updated!" : "Customer added!");
      if (onDone) {
        onDone();
      } else {
        setName("");
        setMobile("");
        setTag("");
        setGhRga("");
        setAddress("");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save customer.";
      toast.error(msg);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="shadow-card">
        <CardHeader className="flex flex-row items-center gap-3 pb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            {isEditing ? (
              <Save className="w-5 h-5 text-primary" />
            ) : (
              <UserPlus className="w-5 h-5 text-primary" />
            )}
          </div>
          <div>
            <CardTitle className="text-xl">
              {isEditing ? "Edit Customer" : "Add New Customer"}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {isEditing
                ? "Update the customer details below."
                : "Fill in the details to add a new customer."}
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Customer Name */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-name" className="font-medium">
                Customer Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="cust-name"
                placeholder="Enter customer name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                data-ocid="customer_entry.input"
              />
              {errors.name && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="customer_entry.error_state"
                >
                  {errors.name}
                </p>
              )}
            </div>

            {/* Mobile No */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-mobile" className="font-medium">
                Mobile No. <span className="text-destructive">*</span>
              </Label>
              <Input
                id="cust-mobile"
                type="tel"
                placeholder="Enter mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                autoComplete="tel"
                data-ocid="customer_entry.input"
                disabled={isEditing}
              />
              {isEditing && (
                <p className="text-xs text-muted-foreground">
                  Mobile number cannot be changed after creation.
                </p>
              )}
              {errors.mobile && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="customer_entry.error_state"
                >
                  {errors.mobile}
                </p>
              )}
            </div>

            {/* Tag */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-tag" className="font-medium">
                Tag
              </Label>
              <Input
                id="cust-tag"
                placeholder="e.g. VIP, Wholesale, Retail"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                data-ocid="customer_entry.input"
              />
            </div>

            {/* GH/RGA */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-ghrga" className="font-medium">
                GH / RGA
              </Label>
              <Select
                value={ghRga}
                onValueChange={(v) => setGhRga(v as GhRgaOption)}
              >
                <SelectTrigger
                  id="cust-ghrga"
                  data-ocid="customer_entry.select"
                >
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  {GH_RGA_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <Label htmlFor="cust-address" className="font-medium">
                Address
              </Label>
              <Textarea
                id="cust-address"
                placeholder="Enter full address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                data-ocid="customer_entry.textarea"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                className="flex-1"
                disabled={mutation.isPending}
                data-ocid="customer_entry.submit_button"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Updating..." : "Adding..."}
                  </>
                ) : isEditing ? (
                  "Update Customer"
                ) : (
                  "Add Customer"
                )}
              </Button>
              {(isEditing || onCancel) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  data-ocid="customer_entry.cancel_button"
                >
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
