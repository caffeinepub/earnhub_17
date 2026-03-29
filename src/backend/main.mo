import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Option "mo:core/Option";
import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // TYPES
  type UserId = Principal;
  type TaskId = Nat;

  // MODULES
  module UserProfile {
    public func compare(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Principal.compare(profile1.userId, profile2.userId);
    };
  };

  // COMPONENTS
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // STATE
  var nextTaskId : TaskId = 0;
  var nextPayoutRequestId : Nat = 0;

  let users = Map.empty<UserId, UserProfile>();
  let tasks = Map.empty<TaskId, Task>();
  let payoutRequests = Map.empty<Nat, PayoutRequest>();
  let activities = Map.empty<UserId, List.List<Activity>>();

  // TYPES
  type ReferralCode = Text;

  type UserProfile = {
    userId : UserId;
    referralCode : Text;
    earnings : Nat;
    pendingBalance : Nat;
    completedTasks : Nat;
    activeReferrals : Nat;
  };

  type Task = {
    id : Nat;
    title : Text;
    category : Text;
    description : Text;
    reward : Nat;
    estimatedTime : Nat;
  };

  type PayoutRequest = {
    id : Nat;
    userId : UserId;
    amount : Nat;
    status : {
      #pending;
      #approved;
      #rejected;
    };
    createdAt : Time.Time;
  };

  type Activity = {
    timestamp : Time.Time;
    details : RecentActivity;
  };

  public type RecentActivity = {
    #taskCompletion : {
      taskId : Nat;
      reward : Nat;
    };
    #payout : {
      payoutId : Nat;
      amount : Nat;
      status : {
        #pending;
        #approved;
        #rejected;
      };
    };
  };

  // USER PROFILE FUNCTIONS
  public query ({ caller }) func getCallerUserProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (users.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (users.get(user)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let updatedProfile = {
      profile with
      userId = caller;
    };
    users.add(caller, updatedProfile);
  };

  // TASK FUNCTIONS
  public shared ({ caller }) func createTask(task : Task) : async TaskId {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create tasks");
    };
    let taskId = nextTaskId;
    nextTaskId += 1;
    let newTask : Task = {
      task with
      id = taskId;
    };
    tasks.add(taskId, newTask);
    taskId;
  };

  public query ({ caller }) func getAllTasks() : async [Task] {
    (tasks.values()).toArray();
  };

  public query ({ caller }) func getTask(taskId : TaskId) : async Task {
    switch (tasks.get(taskId)) {
      case (?task) { task };
      case (null) { Runtime.trap("Task not found") };
    };
  };

  // ACTIVITY FUNCTIONS
  public shared ({ caller }) func completeTask(taskId : TaskId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };
    let task = switch (tasks.get(taskId)) {
      case (?task) { task };
      case (null) { Runtime.trap("Task not found") };
    };
    let user = switch (users.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };

    let updatedProfile : UserProfile = {
      user with
      earnings = user.earnings + task.reward;
      pendingBalance = user.pendingBalance + task.reward;
      completedTasks = user.completedTasks + 1;
    };
    users.add(caller, updatedProfile);

    // Update activity list for the user
    let currentActivities = switch (activities.get(caller)) {
      case (?list) { list };
      case (null) { List.empty<Activity>() };
    };

    let newActivity : Activity = {
      timestamp = Time.now();
      details = #taskCompletion({ taskId; reward = task.reward });
    };

    currentActivities.add(newActivity);
  };

  // PAYOUT FUNCTIONS
  public shared ({ caller }) func requestPayout(amount : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request payouts");
    };

    // Validate amount and create payout request
    let user = switch (users.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("User profile not found") };
    };
    if (amount > user.pendingBalance) {
      Runtime.trap("Insufficient balance for requested payout amount");
    };

    let requestId = nextPayoutRequestId;
    let newRequest : PayoutRequest = {
      id = requestId;
      userId = caller;
      amount;
      status = #pending;
      createdAt = Time.now();
    };

    payoutRequests.add(requestId, newRequest);

    // Update user profile with reduced balance
    let updatedProfile : UserProfile = {
      user with
      pendingBalance = user.pendingBalance - amount;
    };
    users.add(caller, updatedProfile);

    // Add new activity for payout request
    let currentActivities = switch (activities.get(caller)) {
      case (?list) { list };
      case (null) { List.empty<Activity>() };
    };

    let newPayoutActivity : Activity = {
      timestamp = Time.now();
      details = #payout({
        payoutId = requestId;
        amount;
        status = #pending;
      });
    };

    currentActivities.add(newPayoutActivity);

    // Increment payout request ID
    nextPayoutRequestId += 1;
    requestId;
  };

  public query ({ caller }) func getPayoutStatus(requestId : Nat) : async PayoutRequest {
    let request = switch (payoutRequests.get(requestId)) {
      case (?req) { req };
      case (null) { Runtime.trap("Payout request not found") };
    };

    // Only the owner or admin can view payout status
    if (caller != request.userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own payout requests");
    };

    request;
  };

  // REFERRAL FUNCTIONS
  public shared ({ caller }) func getReferralCode() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get referral codes");
    };
    switch (users.get(caller)) {
      case (?profile) { profile.referralCode };
      case (null) { Runtime.trap("User profile not found") };
    };
  };

  // ENHANCED RECENT ACTIVITY QUERY
  public query ({ caller }) func getRecentActivity(userId : Principal, limit : ?Nat) : async [Activity] {
    // Only the user themselves or admin can view activity
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own activity");
    };

    let actList = switch (activities.get(userId)) {
      case (?list) { list };
      case (null) {
        // Return empty array instead of trapping
        return [];
      };
    };
    let sliceSize = Nat.min(actList.size(), limit.get(10));
    Array.tabulate<Activity>(sliceSize, func(i) { actList.at(i) });
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    users.values().toArray().sort();
  };
};
