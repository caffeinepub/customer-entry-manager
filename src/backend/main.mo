import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile System
  public type UserProfile = {
    mobileNumber : Text;
    password : Text; // In production, this should be hashed
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let mobileToUser = Map.empty<Text, Principal>();

  // Admin mobile number
  let ADMIN_MOBILE = "8128111699";

  // Customer/Entity types
  public type Entity = {
    name : Text;
    mobile : Text;
    address : Text;
    ownerMobile : Text;
    entityType : Text;
    subEntities : [Entity];
  };

  module Entity {
    public func compare(e1 : Entity, e2 : Entity) : Order.Order {
      Text.compare(e1.mobile, e2.mobile);
    };
  };

  let entities = Map.empty<Text, Entity>();

  // Helper function to get user's mobile number
  func getUserMobile(caller : Principal) : ?Text {
    switch (userProfiles.get(caller)) {
      case (null) { null };
      case (?profile) { ?profile.mobileNumber };
    };
  };

  // User Profile Management (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // User Registration
  public shared ({ caller }) func registerUser(mobileNumber : Text, password : Text) : async () {
    // Check if mobile number already exists
    switch (mobileToUser.get(mobileNumber)) {
      case (?_) { Runtime.trap("Mobile number already registered") };
      case (null) {
        let profile : UserProfile = {
          mobileNumber = mobileNumber;
          password = password;
        };
        userProfiles.add(caller, profile);
        mobileToUser.add(mobileNumber, caller);

        // Assign role based on mobile number
        if (mobileNumber == ADMIN_MOBILE) {
          AccessControl.assignRole(accessControlState, caller, caller, #admin);
        } else {
          AccessControl.assignRole(accessControlState, caller, caller, #user);
        };
      };
    };
  };

  // Get all users (admin only)
  public query ({ caller }) func getAllUsers() : async [(Principal, UserProfile)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.entries().toArray();
  };

  // Get total registered user count (admin only)
  public query ({ caller }) func getUserCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view user count");
    };
    userProfiles.size();
  };

  // Customer/Entity CRUD Operations
  // Get single entity - only owner or admin
  public query ({ caller }) func getEntity(mobile : Text) : async Entity {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view entities");
    };

    switch (entities.get(mobile)) {
      case (null) { Runtime.trap("Customer does not exist") };
      case (?entity) {
        let callerMobile = switch (getUserMobile(caller)) {
          case (null) { Runtime.trap("User profile not found") };
          case (?m) { m };
        };

        // Check ownership or admin
        if (entity.ownerMobile != callerMobile and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
          Runtime.trap("Unauthorized: Can only view your own customers");
        };

        entity;
      };
    };
  };

  // Get entities by type and owner - must match caller's mobile or be admin
  public query ({ caller }) func getEntitiesByType(entityType : Text, ownerMobile : Text) : async [Entity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view entities");
    };

    let callerMobile = switch (getUserMobile(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?m) { m };
    };

    // Can only query own data unless admin
    if (ownerMobile != callerMobile and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only view your own customers");
    };

    entities.values().toArray().filter(
      func(entity) {
        entity.entityType == entityType and entity.ownerMobile == ownerMobile
      }
    ).sort();
  };

  // Add or update entity - must be owner or creating new
  public shared ({ caller }) func addOrUpdateEntity(entity : Entity) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can modify entities");
    };

    let callerMobile = switch (getUserMobile(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?m) { m };
    };

    // Check if updating existing entity
    switch (entities.get(entity.mobile)) {
      case (null) {
        // New entity - must set owner to caller
        if (entity.ownerMobile != callerMobile) {
          Runtime.trap("Unauthorized: Can only create customers for yourself");
        };
      };
      case (?existing) {
        // Updating - must be owner or admin
        let isAdmin = AccessControl.hasPermission(accessControlState, caller, #admin);
        if (existing.ownerMobile != callerMobile and not isAdmin) {
          Runtime.trap("Unauthorized: Can only update your own customers");
        };
        // Prevent changing ownership unless admin
        if (entity.ownerMobile != existing.ownerMobile and not isAdmin) {
          Runtime.trap("Unauthorized: Cannot change customer ownership");
        };
      };
    };

    entities.add(entity.mobile, entity);
  };

  // Delete entity - must be owner or admin
  public shared ({ caller }) func deleteEntity(mobile : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can delete entities");
    };

    let callerMobile = switch (getUserMobile(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?m) { m };
    };

    switch (entities.get(mobile)) {
      case (null) { Runtime.trap("Customer does not exist") };
      case (?entity) {
        if (entity.ownerMobile != callerMobile and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
          Runtime.trap("Unauthorized: Can only delete your own customers");
        };
        entities.remove(mobile);
      };
    };
  };

  // Get all customers - admin only
  public query ({ caller }) func getAllCustomers() : async [Entity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all customers");
    };
    entities.values().toArray().sort();
  };

  // Get customers by owner - must be own data or admin
  public query ({ caller }) func getOwnerCustomers(ownerMobile : Text) : async [Entity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view customers");
    };

    let callerMobile = switch (getUserMobile(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?m) { m };
    };

    if (ownerMobile != callerMobile and not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Can only view your own customers");
    };

    entities.values().toArray().filter(
      func(entity) { entity.ownerMobile == ownerMobile }
    );
  };
};
