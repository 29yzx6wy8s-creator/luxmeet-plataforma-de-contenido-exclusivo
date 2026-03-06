import AccessControl "authorization/access-control";
import BlobStorage "blob-storage/Mixin";
import Registry "blob-storage/registry";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Debug "mo:base/Debug";
import Array "mo:base/Array";
import Time "mo:base/Time";

actor {
  let accessControlState = AccessControl.initState();
  let registry = Registry.new();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type UserProfile = {
    name : Text;
    bio : Text;
    profilePicture : Text;
    banner : Text;
    pricing : Nat;
    nickname : Text;
    phoneNumber : Text;
  };

  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  var userProfiles = principalMap.empty<UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    principalMap.get(userProfiles, caller);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  public query func searchUsersByNickname(nickname : Text) : async [UserProfile] {
    let allProfiles = Iter.toArray(principalMap.vals(userProfiles));
    Array.filter<UserProfile>(
      allProfiles,
      func(profile) {
        Text.contains(Text.toLowercase(profile.nickname), #text(Text.toLowercase(nickname)));
      },
    );
  };

  public query func searchUsersByPhoneNumber(phoneNumber : Text) : async [UserProfile] {
    let allProfiles = Iter.toArray(principalMap.vals(userProfiles));
    Array.filter<UserProfile>(
      allProfiles,
      func(profile) {
        Text.contains(Text.toLowercase(profile.phoneNumber), #text(Text.toLowercase(phoneNumber)));
      },
    );
  };

  public shared ({ caller }) func registerFileReference(path : Text, hash : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden subir archivos");
    };
    Registry.add(registry, path, hash);
  };

  public query ({ caller }) func getFileReference(path : Text) : async Registry.FileReference {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden acceder a archivos");
    };
    Registry.get(registry, path);
  };

  public query ({ caller }) func listFileReferences() : async [Registry.FileReference] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden listar archivos");
    };
    Registry.list(registry);
  };

  public shared ({ caller }) func dropFileReference(path : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden eliminar archivos");
    };
    Registry.remove(registry, path);
  };

  public type Content = {
    id : Text;
    creator : Principal;
    title : Text;
    description : Text;
    mediaPath : Text;
    isPremium : Bool;
    category : Text;
    likes : Nat;
  };

  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  var contents = textMap.empty<Content>();

  public query func getContents() : async [Content] {
    Iter.toArray(textMap.vals(contents));
  };

  public shared ({ caller }) func addContent(content : Content) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden agregar contenido");
    };
    contents := textMap.put(contents, content.id, content);
  };

  public shared ({ caller }) func updateContent(content : Content) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden actualizar contenido");
    };
    contents := textMap.put(contents, content.id, content);
  };

  public shared ({ caller }) func deleteContent(contentId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden eliminar contenido");
    };
    contents := textMap.delete(contents, contentId);
  };

  var stripeConfiguration : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfiguration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Debug.trap("No autorizado: Solo administradores pueden configurar Stripe");
    };
    stripeConfiguration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfiguration) {
      case null Debug.trap("Stripe debe ser configurado primero");
      case (?value) value;
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public type SignalMessage = {
    sender : Principal;
    receiver : Principal;
    message : Text;
  };

  public type Room = {
    id : Text;
    participants : [Principal];
  };

  transient let roomMap = OrderedMap.Make<Text>(Text.compare);
  var rooms = roomMap.empty<Room>();

  transient let signalMap = OrderedMap.Make<Principal>(Principal.compare);
  var signals = signalMap.empty<[SignalMessage]>();

  public shared ({ caller }) func joinRoom(roomId : Text) : async () {
    let room = switch (roomMap.get(rooms, roomId)) {
      case null {
        {
          id = roomId;
          participants = [caller];
        };
      };
      case (?existingRoom) {
        let updatedParticipants = Array.append(existingRoom.participants, [caller]);
        {
          id = roomId;
          participants = updatedParticipants;
        };
      };
    };
    rooms := roomMap.put(rooms, roomId, room);
  };

  public query func getRoomParticipants(roomId : Text) : async [Principal] {
    switch (roomMap.get(rooms, roomId)) {
      case null [];
      case (?room) room.participants;
    };
  };

  public shared ({ caller }) func leaveRoom(roomId : Text) : async () {
    switch (roomMap.get(rooms, roomId)) {
      case null {};
      case (?room) {
        let updatedParticipants = Array.filter<Principal>(
          room.participants,
          func(p) { p != caller },
        );
        if (updatedParticipants.size() == 0) {
          rooms := roomMap.delete(rooms, roomId);
        } else {
          rooms := roomMap.put(
            rooms,
            roomId,
            {
              id = roomId;
              participants = updatedParticipants;
            },
          );
        };
      };
    };
  };

  public shared ({ caller }) func sendSignalToRoom(roomId : Text, message : Text) : async () {
    switch (roomMap.get(rooms, roomId)) {
      case null {};
      case (?room) {
        for (participant in room.participants.vals()) {
          if (participant != caller) {
            let signal : SignalMessage = {
              sender = caller;
              receiver = participant;
              message;
            };

            let existingSignals = switch (signalMap.get(signals, participant)) {
              case null [];
              case (?msgs) msgs;
            };

            signals := signalMap.put(signals, participant, Array.append(existingSignals, [signal]));
          };
        };
      };
    };
  };

  public query ({ caller }) func getSignals() : async [SignalMessage] {
    switch (signalMap.get(signals, caller)) {
      case null [];
      case (?msgs) msgs;
    };
  };

  public shared ({ caller }) func clearSignals() : async () {
    signals := signalMap.delete(signals, caller);
  };

  public query func getCanisterId() : async Text {
    "Este es el identificador público del canister backend. Funciona como el backend descentralizado de la plataforma y permite el acceso seguro a todas las funcionalidades y datos almacenados en la blockchain de Internet Computer.";
  };

  public type ChatMessage = {
    sender : Principal;
    receiver : Principal;
    content : Text;
    timestamp : Int;
  };

  public type Chat = {
    participants : [Principal];
    messages : [ChatMessage];
  };

  transient let chatMap = OrderedMap.Make<Text>(Text.compare);
  var chats = chatMap.empty<Chat>();

  public shared ({ caller }) func sendMessage(receiver : Principal, content : Text) : async () {
    let chatId = generateChatId(caller, receiver);
    let message : ChatMessage = {
      sender = caller;
      receiver;
      content;
      timestamp = Time.now();
    };

    let chat = switch (chatMap.get(chats, chatId)) {
      case null {
        {
          participants = [caller, receiver];
          messages = [message];
        };
      };
      case (?existingChat) {
        {
          participants = existingChat.participants;
          messages = Array.append(existingChat.messages, [message]);
        };
      };
    };
    chats := chatMap.put(chats, chatId, chat);

    // Send signal to receiver to notify about new message
    let signal : SignalMessage = {
      sender = caller;
      receiver;
      message = "Nuevo mensaje de chat";
    };

    let existingSignals = switch (signalMap.get(signals, receiver)) {
      case null [];
      case (?msgs) msgs;
    };

    signals := signalMap.put(signals, receiver, Array.append(existingSignals, [signal]));
  };

  public query ({ caller }) func getChatWithUser(user : Principal) : async ?Chat {
    let chatId = generateChatId(caller, user);
    chatMap.get(chats, chatId);
  };

  public query ({ caller }) func getAllChats() : async [Chat] {
    let allChats = Iter.toArray(chatMap.vals(chats));
    Array.filter<Chat>(
      allChats,
      func(chat) {
        Array.find<Principal>(chat.participants, func(p) { p == caller }) != null;
      },
    );
  };

  public type Contact = {
    owner : Principal;
    contactNickname : Text;
    contactPrincipal : Principal;
  };

  transient let contactMap = OrderedMap.Make<Principal>(Principal.compare);
  var contacts = contactMap.empty<[Contact]>();

  public shared ({ caller }) func addContact(nickname : Text, contactPrincipal : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("No autorizado: Solo usuarios registrados pueden agregar contactos");
    };

    let newContact : Contact = {
      owner = caller;
      contactNickname = nickname;
      contactPrincipal;
    };

    let existingContacts = switch (contactMap.get(contacts, caller)) {
      case null [];
      case (?c) c;
    };

    contacts := contactMap.put(contacts, caller, Array.append(existingContacts, [newContact]));
  };

  public query ({ caller }) func getContacts() : async [Contact] {
    switch (contactMap.get(contacts, caller)) {
      case null [];
      case (?c) c;
    };
  };

  public shared ({ caller }) func removeContact(nickname : Text) : async () {
    let existingContacts = switch (contactMap.get(contacts, caller)) {
      case null [];
      case (?c) c;
    };

    let updatedContacts = Array.filter<Contact>(
      existingContacts,
      func(contact) { contact.contactNickname != nickname },
    );

    contacts := contactMap.put(contacts, caller, updatedContacts);
  };

  public shared ({ caller }) func initiateVideoCall(contactIdentifier : Text) : async () {
    let contactPrincipal = findContactPrincipal(caller, contactIdentifier);
    let roomId = generateChatId(caller, contactPrincipal);
    await joinRoom(roomId);
  };

  func findContactPrincipal(caller : Principal, identifier : Text) : Principal {
    switch (contactMap.get(contacts, caller)) {
      case null Debug.trap("Contacto no encontrado");
      case (?userContacts) {
        switch (Array.find<Contact>(userContacts, func(c) { c.contactNickname == identifier })) {
          case null Debug.trap("Contacto no encontrado");
          case (?contact) contact.contactPrincipal;
        };
      };
    };
  };

  func generateChatId(user1 : Principal, user2 : Principal) : Text {
    let id1 = Principal.toText(user1);
    let id2 = Principal.toText(user2);
    if (Text.less(id1, id2)) {
      id1 # "-" # id2;
    } else {
      id2 # "-" # id1;
    };
  };

  include BlobStorage(registry);
};
