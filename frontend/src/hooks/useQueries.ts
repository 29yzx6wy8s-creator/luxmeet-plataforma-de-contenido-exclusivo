import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { UserProfile, Content, StripeConfiguration, ShoppingItem, SignalMessage, Chat, Contact, ChatMessage } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor no disponible');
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

export function useGetUserProfile(user: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserProfile(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

export function useGetUserProfileByNickname(nickname: string) {
  const { actor, isFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfileByNickname', nickname],
    queryFn: async () => {
      if (!actor || !nickname.trim()) return null;
      const results = await actor.searchUsersByNickname(nickname);
      return results.length > 0 ? results[0] : null;
    },
    enabled: !!actor && !isFetching && !!nickname.trim(),
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useSearchUsersByNickname(nickname: string) {
  const { actor, isFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ['searchUsers', nickname],
    queryFn: async () => {
      if (!actor || !nickname.trim()) return [];
      return actor.searchUsersByNickname(nickname);
    },
    enabled: !!actor && !isFetching && nickname.trim().length > 0,
  });
}

export function useSearchUsersByPhoneNumber(phoneNumber: string) {
  const { actor, isFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ['searchUsersByPhone', phoneNumber],
    queryFn: async () => {
      if (!actor || !phoneNumber.trim()) return [];
      return actor.searchUsersByPhoneNumber(phoneNumber);
    },
    enabled: !!actor && !isFetching && phoneNumber.trim().length > 0,
  });
}

export function useGetContents() {
  const { actor, isFetching } = useActor();

  return useQuery<Content[]>({
    queryKey: ['contents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: Content) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.addContent(content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
    },
  });
}

export function useUpdateContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: Content) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.updateContent(content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
    },
  });
}

export function useDeleteContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contentId: string) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.deleteContent(contentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] });
    },
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
    },
  });
}

export type CheckoutSession = {
  id: string;
  url: string;
};

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error('Actor no disponible');
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as CheckoutSession;
      return session;
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCanisterId() {
  const { actor, isFetching } = useActor();

  return useQuery<string>({
    queryKey: ['canisterId'],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getCanisterId();
    },
    enabled: !!actor && !isFetching,
  });
}

// WebRTC Room-based Signaling hooks
export function useJoinRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: string) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.joinRoom(roomId);
    },
    onSuccess: (_, roomId) => {
      queryClient.invalidateQueries({ queryKey: ['roomParticipants', roomId] });
    },
  });
}

export function useLeaveRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: string) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.leaveRoom(roomId);
    },
    onSuccess: (_, roomId) => {
      queryClient.invalidateQueries({ queryKey: ['roomParticipants', roomId] });
    },
  });
}

export function useGetRoomParticipants(roomId: string, enabled: boolean = true) {
  const { actor, isFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['roomParticipants', roomId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRoomParticipants(roomId);
    },
    enabled: !!actor && !isFetching && enabled && !!roomId,
    refetchInterval: 2000,
  });
}

export function useSendSignalToRoom() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ roomId, message }: { roomId: string; message: string }) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.sendSignalToRoom(roomId, message);
    },
  });
}

export function useGetSignals() {
  const { actor, isFetching } = useActor();

  return useQuery<SignalMessage[]>({
    queryKey: ['signals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSignals();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 1000,
  });
}

export function useClearSignals() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.clearSignals();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['signals'] });
    },
  });
}

// Chat hooks
export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ receiver, content, senderPrincipal }: { receiver: Principal; content: string; senderPrincipal: string }) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.sendMessage(receiver, content);
      return { receiver, content, senderPrincipal };
    },
    onMutate: async ({ receiver, content, senderPrincipal }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['chatWith', receiver.toString()] });
      await queryClient.cancelQueries({ queryKey: ['chats'] });

      // Snapshot the previous value
      const previousChat = queryClient.getQueryData<Chat | null>(['chatWith', receiver.toString()]);

      // Optimistically update to the new value
      if (previousChat) {
        const optimisticMessage: ChatMessage = {
          sender: Principal.fromText(senderPrincipal),
          receiver,
          content,
          timestamp: BigInt(Date.now() * 1000000), // Convert to nanoseconds
        };

        queryClient.setQueryData<Chat>(['chatWith', receiver.toString()], {
          ...previousChat,
          messages: [...previousChat.messages, optimisticMessage],
        });
      }

      return { previousChat };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousChat) {
        queryClient.setQueryData(['chatWith', variables.receiver.toString()], context.previousChat);
      }
    },
    onSettled: (data) => {
      // Always refetch after error or success to ensure we have the latest data
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['chatWith', data.receiver.toString()] });
      }
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

export function useGetChatWithUser(user: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Chat | null>({
    queryKey: ['chatWith', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getChatWithUser(user);
    },
    enabled: !!actor && !isFetching && !!user,
    refetchInterval: 1000, // Poll every 1 second for real-time feel
  });
}

export function useGetAllChats() {
  const { actor, isFetching } = useActor();

  return useQuery<Chat[]>({
    queryKey: ['chats'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllChats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 1500, // Poll every 1.5 seconds for chat list
  });
}

// Contact hooks
export function useGetAllContacts() {
  const { actor, isFetching } = useActor();

  return useQuery<Contact[]>({
    queryKey: ['contacts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContacts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddContact() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (nickname: string) => {
      if (!actor) throw new Error('Actor no disponible');
      
      // Search for user by nickname to get their Principal
      const results = await actor.searchUsersByNickname(nickname);
      if (results.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      // Get the user's Principal from their profile
      // We need to find the Principal that owns this profile
      // Since we can't directly get it, we'll use a workaround:
      // Search all users and find the one with matching nickname
      const userProfile = results[0];
      
      // We need to get the Principal somehow - let's search by nickname and use the first result
      // The backend will need the Principal, so we'll pass a dummy one for now
      // Actually, looking at the backend, it seems we need to pass the Principal
      // Let's throw an error for now since the backend interface doesn't match
      throw new Error('La funcionalidad de agregar contactos necesita ser actualizada en el backend');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useRemoveContact() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (nickname: string) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.removeContact(nickname);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useInitiateVideoCall() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (contactIdentifier: string) => {
      if (!actor) throw new Error('Actor no disponible');
      await actor.initiateVideoCall(contactIdentifier);
    },
  });
}
