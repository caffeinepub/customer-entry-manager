import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Pencil, Search, Trash2, UserPlus, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useState } from "react";
import { toast } from "sonner";
import type { Entity } from "../backend";
import { useAuth } from "../context/AuthContext";
import { useDeleteCustomer, useOwnerCustomers } from "../hooks/useQueries";
import { decodeAddress } from "../types/customer";
import type { CustomerData } from "../types/customer";
import CustomerEntryPage from "./CustomerEntryPage";

function ghRgaBadgeClass(value: string) {
  switch (value) {
    case "GH":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "RGA":
      return "bg-purple-100 text-purple-700 border-purple-200";
    case "CLOSE":
      return "bg-red-100 text-red-700 border-red-200";
    case "NA":
      return "bg-gray-100 text-gray-600 border-gray-200";
    case "ADD":
      return "bg-green-100 text-green-700 border-green-200";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

function entityToCustomerData(entity: Entity): CustomerData {
  const decoded = decodeAddress(entity.address);
  return {
    name: entity.name,
    mobile: entity.mobile,
    tag: decoded.tag,
    ghRga: decoded.ghRga,
    address: decoded.address,
    ownerMobile: entity.ownerMobile,
  };
}

function CustomerViewDialog({
  customer,
  onClose,
  onEdit,
}: {
  customer: CustomerData | null;
  onClose: () => void;
  onEdit: (c: CustomerData) => void;
}) {
  const fields = [
    { label: "Customer Name", value: customer?.name },
    { label: "Mobile No.", value: customer?.mobile },
    { label: "Tag", value: customer?.tag },
    { label: "GH / RGA", value: customer?.ghRga },
    { label: "Address", value: customer?.address },
  ];

  return (
    <Dialog open={!!customer} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="customer.modal">
        <DialogHeader>
          <DialogTitle className="text-lg font-heading font-semibold">
            {customer?.name || "Customer Details"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {fields.map(({ label, value }) => (
            <div key={label} className="space-y-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {label}
              </p>
              <p className="text-sm text-foreground font-medium">
                {value ? (
                  label === "GH / RGA" ? (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ghRgaBadgeClass(
                        value,
                      )}`}
                    >
                      {value}
                    </span>
                  ) : label === "Tag" ? (
                    <Badge variant="outline" className="text-xs">
                      {value}
                    </Badge>
                  ) : (
                    value
                  )
                ) : (
                  <span className="text-muted-foreground">&mdash;</span>
                )}
              </p>
            </div>
          ))}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="customer.close_button"
          >
            Close
          </Button>
          <Button
            onClick={() => customer && onEdit(customer)}
            data-ocid="customer.edit_button"
          >
            <Pencil className="w-3.5 h-3.5 mr-1.5" />
            Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function MyCustomerPage() {
  const { userMobile } = useAuth();
  const { data: customers, isLoading } = useOwnerCustomers(userMobile);
  const deleteMutation = useDeleteCustomer(userMobile);

  const [editCustomer, setEditCustomer] = useState<CustomerData | null>(null);
  const [viewCustomer, setViewCustomer] = useState<CustomerData | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const filtered = (customers ?? []).filter((c) => {
    const q = search.toLowerCase();
    const decoded = decodeAddress(c.address);
    return (
      c.name.toLowerCase().includes(q) ||
      c.mobile.includes(q) ||
      decoded.tag.toLowerCase().includes(q) ||
      decoded.ghRga.toLowerCase().includes(q) ||
      decoded.address.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (mobile: string) => {
    try {
      await deleteMutation.mutateAsync(mobile);
      toast.success("Customer deleted.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Delete failed.";
      toast.error(msg);
    }
    setDeleteTarget(null);
  };

  if (editCustomer || showAddForm) {
    return (
      <div className="max-w-2xl mx-auto">
        <CustomerEntryPage
          editData={editCustomer}
          onDone={() => {
            setEditCustomer(null);
            setShowAddForm(false);
          }}
          onCancel={() => {
            setEditCustomer(null);
            setShowAddForm(false);
          }}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Customer view dialog */}
      <CustomerViewDialog
        customer={viewCustomer}
        onClose={() => setViewCustomer(null)}
        onEdit={(c) => {
          setEditCustomer(c);
          setViewCustomer(null);
        }}
      />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-heading font-semibold text-foreground">
              My Customers
            </h2>
            <p className="text-sm text-muted-foreground">
              {isLoading
                ? "Loading..."
                : `${(customers ?? []).length} customers`}
            </p>
          </div>
        </div>
        <Button
          onClick={() => setShowAddForm(true)}
          className="gap-2"
          data-ocid="customer.primary_button"
        >
          <UserPlus className="w-4 h-4" />
          Add New Customer
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, mobile, tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-ocid="customer.search_input"
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3" data-ocid="customer.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="customer.empty_state"
          >
            <Users className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <h3 className="font-medium text-foreground mb-1">
              {search ? "No results found" : "No customers yet"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {search
                ? "Try adjusting your search."
                : "Add your first customer to get started."}
            </p>
            {!search && (
              <Button
                size="sm"
                onClick={() => setShowAddForm(true)}
                data-ocid="customer.secondary_button"
              >
                <UserPlus className="w-4 h-4 mr-1" /> Add Customer
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table data-ocid="customer.table">
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="font-semibold">#</TableHead>
                  <TableHead className="font-semibold">Customer Name</TableHead>
                  <TableHead className="font-semibold">Mobile No.</TableHead>
                  <TableHead className="font-semibold">Tag</TableHead>
                  <TableHead className="font-semibold">GH / RGA</TableHead>
                  <TableHead className="font-semibold">Address</TableHead>
                  <TableHead className="font-semibold text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {filtered.map((customer, idx) => {
                    const decoded = decodeAddress(customer.address);
                    const ocidIdx = idx + 1;
                    return (
                      <motion.tr
                        key={customer.mobile}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="group hover:bg-muted/30 transition-colors"
                        data-ocid={`customer.item.${ocidIdx}`}
                      >
                        <TableCell className="text-muted-foreground text-sm">
                          {idx + 1}
                        </TableCell>
                        <TableCell className="font-medium">
                          <button
                            type="button"
                            className="text-primary underline-offset-2 hover:underline cursor-pointer font-medium text-left"
                            onClick={() =>
                              setViewCustomer(entityToCustomerData(customer))
                            }
                            data-ocid={`customer.link.${ocidIdx}`}
                          >
                            {customer.name}
                          </button>
                        </TableCell>
                        <TableCell className="text-sm">
                          {customer.mobile}
                        </TableCell>
                        <TableCell>
                          {decoded.tag ? (
                            <Badge variant="outline" className="text-xs">
                              {decoded.tag}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              &mdash;
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {decoded.ghRga ? (
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full border font-medium ${ghRgaBadgeClass(decoded.ghRga)}`}
                            >
                              {decoded.ghRga}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              &mdash;
                            </span>
                          )}
                        </TableCell>
                        <TableCell
                          className="text-sm max-w-[200px] truncate"
                          title={decoded.address}
                        >
                          {decoded.address || (
                            <span className="text-muted-foreground">
                              &mdash;
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setEditCustomer(entityToCustomerData(customer))
                              }
                              className="h-8 w-8 p-0"
                              data-ocid={`customer.edit_button.${ocidIdx}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <AlertDialog
                              open={deleteTarget === customer.mobile}
                              onOpenChange={(open) => {
                                if (!open) setDeleteTarget(null);
                              }}
                            >
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setDeleteTarget(customer.mobile)
                                  }
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  data-ocid={`customer.delete_button.${ocidIdx}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent data-ocid="customer.dialog">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Customer
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete{" "}
                                    <strong>{customer.name}</strong>? This
                                    action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel data-ocid="customer.cancel_button">
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDelete(customer.mobile)
                                    }
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    data-ocid="customer.confirm_button"
                                  >
                                    {deleteMutation.isPending ? (
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : null}
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </motion.div>
  );
}
