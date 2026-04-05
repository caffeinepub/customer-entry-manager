import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Entity, UserProfile } from "../backend";
import { encodeAddress } from "../types/customer";
import type { CustomerData } from "../types/customer";
import { useActor } from "./useActor";

export function useCallerProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}

export function useOwnerCustomers(ownerMobile: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Entity[]>({
    queryKey: ["ownerCustomers", ownerMobile],
    queryFn: async () => {
      if (!actor || !ownerMobile) return [];
      return actor.getOwnerCustomers(ownerMobile);
    },
    enabled: !!actor && !isFetching && !!ownerMobile,
  });
}

export function useAllCustomers() {
  const { actor, isFetching } = useActor();
  return useQuery<Entity[]>({
    queryKey: ["allCustomers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserCount() {
  const { actor, isFetching } = useActor();
  return useQuery<number>({
    queryKey: ["userCount"],
    queryFn: async () => {
      if (!actor) return 0;
      const users = await actor.getAllUsers();
      return users.length;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddOrUpdateCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (data: CustomerData) => {
      if (!actor) throw new Error("Not connected");
      const entity: Entity = {
        name: data.name,
        mobile: data.mobile,
        entityType: "customer",
        ownerMobile: data.ownerMobile,
        address: encodeAddress(data.address, data.tag, data.ghRga),
        subEntities: [],
      };
      await actor.addOrUpdateEntity(entity);
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["ownerCustomers", vars.ownerMobile] });
      qc.invalidateQueries({ queryKey: ["allCustomers"] });
    },
  });
}

export function useDeleteCustomer(ownerMobile: string | null) {
  const { actor } = useActor();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (mobile: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteEntity(mobile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ownerCustomers", ownerMobile] });
      qc.invalidateQueries({ queryKey: ["allCustomers"] });
    },
  });
}

export function useRegisterUser() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      mobileNumber,
      password,
    }: {
      mobileNumber: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      await actor.registerUser(mobileNumber, password);
      await actor.saveCallerUserProfile({ mobileNumber, password });
    },
  });
}

export function useLoginUser() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      mobileNumber,
      password,
    }: {
      mobileNumber: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const profile = await actor.getCallerUserProfile();
      if (!profile) {
        throw new Error("No account found. Please register first.");
      }
      if (
        profile.mobileNumber !== mobileNumber ||
        profile.password !== password
      ) {
        throw new Error("Invalid mobile number or password.");
      }
      return profile;
    },
  });
}
