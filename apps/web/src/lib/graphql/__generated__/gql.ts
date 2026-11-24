/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ExpeditionModel_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n  }\n": typeof types.ExpeditionModel_ExpeditionFragmentDoc,
    "\n  query ActiveExpedition {\n    activeExpedition {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": typeof types.ActiveExpeditionDocument,
    "\n  mutation StartExpedition($locationId: ID!) {\n    startExpedition(locationId: $locationId) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": typeof types.StartExpeditionDocument,
    "\n  mutation ClaimExpedition($id: ID!) {\n    claimExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": typeof types.ClaimExpeditionDocument,
    "\n  mutation CancelExpedition($id: ID!) {\n    cancelExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": typeof types.CancelExpeditionDocument,
    "\n  fragment ExpeditionEstimate_ExpeditionEstimate on ExpeditionEstimate {\n    duration\n    reward\n    bonusPercent\n    playerLevel\n    requiredLevel\n  }\n": typeof types.ExpeditionEstimate_ExpeditionEstimateFragmentDoc,
    "\n  query ExpeditionEstimate($locationId: ID!) {\n    expeditionEstimate(locationId: $locationId) {\n      ...ExpeditionEstimate_ExpeditionEstimate\n    }\n  }\n": typeof types.ExpeditionEstimateDocument,
    "\n  fragment LocationForm_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n": typeof types.LocationForm_LocationFragmentDoc,
    "\n  mutation CreateLocation($input: CreateLocationInput!) {\n    createLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n": typeof types.CreateLocationDocument,
    "\n  mutation UpdateLocation($input: UpdateLocationInput!) {\n    updateLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n": typeof types.UpdateLocationDocument,
    "\n  mutation DeleteLocation($id: String!) {\n    deleteLocation(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteLocationDocument,
    "\n  fragment LocationModel_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n": typeof types.LocationModel_LocationFragmentDoc,
    "\n  query Locations {\n    locations {\n      ...LocationModel_Location\n    }\n  }\n": typeof types.LocationsDocument,
    "\n  fragment AccessoryForm_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n": typeof types.AccessoryForm_AccessoryFragmentDoc,
    "\n  mutation CreateAccessory($input: CreateAccessoryInput!) {\n    createAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n": typeof types.CreateAccessoryDocument,
    "\n  mutation UpdateAccessory($input: UpdateAccessoryInput!) {\n    updateAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n": typeof types.UpdateAccessoryDocument,
    "\n  fragment AccessoryListItem_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n": typeof types.AccessoryListItem_AccessoryFragmentDoc,
    "\n  query Accessories($page: Int, $limit: Int) {\n    accessories(page: $page, limit: $limit) {\n      items {\n        ...AccessoryListItem_Accessory\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.AccessoriesDocument,
    "\n  mutation PurchaseAccessory($accessoryId: ID!) {\n    purchaseAccessory(accessoryId: $accessoryId) {\n      balance\n      accessory {\n        id\n        isOwned\n      }\n    }\n  }\n": typeof types.PurchaseAccessoryDocument,
    "\n  mutation DeleteAccessory($id: String!) {\n    deleteAccessory(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteAccessoryDocument,
    "\n  fragment CatForm_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n": typeof types.CatForm_CatFragmentDoc,
    "\n  mutation CreateCat($input: CreateCatInput!) {\n    createCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n": typeof types.CreateCatDocument,
    "\n  mutation UpdateCat($input: UpdateCatInput!) {\n    updateCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n": typeof types.UpdateCatDocument,
    "\n  fragment CatListItem_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n": typeof types.CatListItem_CatFragmentDoc,
    "\n  query Cats($page: Int, $limit: Int) {\n    cats(page: $page, limit: $limit) {\n      items {\n        ...CatListItem_Cat\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.CatsDocument,
    "\n  mutation PurchaseCat($catId: ID!) {\n    purchaseCat(catId: $catId) {\n      balance\n      cat {\n        id\n        isOwned\n      }\n    }\n  }\n": typeof types.PurchaseCatDocument,
    "\n  mutation DeleteCat($id: String!) {\n    deleteCat(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteCatDocument,
    "\n  fragment CharacterPreview_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n": typeof types.CharacterPreview_CharacterFragmentDoc,
    "\n  query CharacterBuilder {\n    characterOptions {\n      cats {\n        id\n        name\n        imgPath\n      }\n      accessories {\n        id\n        name\n        imgPath\n      }\n    }\n    character {\n      ...CharacterPreview_Character\n    }\n  }\n": typeof types.CharacterBuilderDocument,
    "\n  mutation UpdateCharacter($input: UpdateCharacterInput!) {\n    updateCharacter(input: $input) {\n      ...CharacterPreview_Character\n    }\n  }\n": typeof types.UpdateCharacterDocument,
    "\n  fragment CharacterSummary_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n    xpProgress {\n      currentXp\n      level\n      nextLevelXp\n    }\n  }\n": typeof types.CharacterSummary_CharacterFragmentDoc,
    "\n  query Character {\n    character {\n      ...CharacterSummary_Character\n    }\n  }\n": typeof types.CharacterDocument,
    "\n  fragment XpLevelForm_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n": typeof types.XpLevelForm_XpLevelFragmentDoc,
    "\n  mutation CreateXpLevel($input: CreateXpLevelInput!) {\n    createXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n": typeof types.CreateXpLevelDocument,
    "\n  mutation UpdateXpLevel($input: UpdateXpLevelInput!) {\n    updateXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n": typeof types.UpdateXpLevelDocument,
    "\n  mutation DeleteLastXpLevel {\n    deleteLastXpLevel {\n      level\n      xpRequired\n    }\n  }\n": typeof types.DeleteLastXpLevelDocument,
    "\n  fragment XpLevelTable_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n": typeof types.XpLevelTable_XpLevelFragmentDoc,
    "\n  query XpLevels {\n    xpLevels {\n      ...XpLevelTable_XpLevel\n    }\n  }\n": typeof types.XpLevelsDocument,
    "\n  query CoinBalance {\n    me {\n      id\n      balance\n    }\n  }\n": typeof types.CoinBalanceDocument,
    "\n  fragment CoinPackForm_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n": typeof types.CoinPackForm_CoinPackFragmentDoc,
    "\n  mutation CreateCoinPack($input: CreateCoinPackInput!) {\n    createCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n": typeof types.CreateCoinPackDocument,
    "\n  mutation UpdateCoinPack($input: UpdateCoinPackInput!) {\n    updateCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n": typeof types.UpdateCoinPackDocument,
    "\n  fragment CoinPackListItem_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n": typeof types.CoinPackListItem_CoinPackFragmentDoc,
    "\n  query CoinPacks($page: Int, $limit: Int) {\n    coinPacks(page: $page, limit: $limit) {\n      items {\n        ...CoinPackListItem_CoinPack\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.CoinPacksDocument,
    "\n  mutation CreateCoinPackPayment($input: CreateCoinPackPaymentInput!) {\n    createCoinPackPayment(input: $input) {\n      paymentId\n      checkoutUrl\n    }\n  }\n": typeof types.CreateCoinPackPaymentDocument,
    "\n  mutation DeleteCoinPack($id: String!) {\n    deleteCoinPack(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteCoinPackDocument,
    "\n  fragment CoinTransactionListItem_CoinTransaction on CoinTransaction {\n    id\n    amount\n    type\n    createdAt\n    paymentId\n    note\n    purchase {\n      itemType\n      cat {\n        id\n        name\n      }\n      accessory {\n        id\n        name\n      }\n    }\n    expedition {\n      id\n      location {\n        id\n        name\n      }\n    }\n  }\n": typeof types.CoinTransactionListItem_CoinTransactionFragmentDoc,
    "\n  query MyCoinTransactions($page: Int!, $limit: Int!) {\n    myCoinTransactions(page: $page, limit: $limit) {\n      items {\n        ...CoinTransactionListItem_CoinTransaction\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.MyCoinTransactionsDocument,
    "\n  mutation AdjustUserCoins($input: AdjustUserCoinsInput!) {\n    adjustUserCoins(input: $input) {\n      id\n      amount\n      note\n    }\n  }\n": typeof types.AdjustUserCoinsDocument,
    "\n  fragment CoinUserTable_Profile on Profile {\n    id\n    username\n    balance\n  }\n": typeof types.CoinUserTable_ProfileFragmentDoc,
    "\n  query CoinUsers($page: Int!, $limit: Int!) {\n    users(page: $page, limit: $limit) {\n      items {\n        ...CoinUserTable_Profile\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.CoinUsersDocument,
    "\n  fragment DashboardExpedition_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n    location {\n      id\n      name\n    }\n  }\n": typeof types.DashboardExpedition_ExpeditionFragmentDoc,
    "\n  query Dashboard($sessionsLimit: Int!) {\n    character {\n      ...CharacterSummary_Character\n    }\n    activeExpedition {\n      ...DashboardExpedition_Expedition\n    }\n    activeWorkoutSession {\n      id\n      startedAt\n      workoutPlan {\n        id\n        title\n      }\n    }\n    workoutSessions(page: 1, limit: $sessionsLimit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n    myBodyMetrics(filter: {}) {\n      ...StatisticContent_BodyMetricData\n    }\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n": typeof types.DashboardDocument,
    "\n  fragment EquipmentForm_equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.EquipmentForm_EquipmentFragmentDoc,
    "\n  mutation CreateEquipment($input: CreateEquipmentInput!) {\n    createEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n": typeof types.CreateEquipmentDocument,
    "\n  mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n    updateEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n": typeof types.UpdateEquipmentDocument,
    "\n  query GetEquipmentOptions {\n    equipments {\n      id\n      name\n    }\n  }\n": typeof types.GetEquipmentOptionsDocument,
    "\n  mutation DeleteEquipment($id: String!) {\n    deleteEquipment(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteEquipmentDocument,
    "\n  fragment EquipmentTable_Equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.EquipmentTable_EquipmentFragmentDoc,
    "\n  query Equipments {\n    equipments {\n      ...EquipmentTable_Equipment\n    }\n  }\n": typeof types.EquipmentsDocument,
    "\n  fragment ExerciseTypeForm_exerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.ExerciseTypeForm_ExerciseTypeFragmentDoc,
    "\n  mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n    createExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n": typeof types.CreateExerciseTypeDocument,
    "\n  mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n    updateExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n": typeof types.UpdateExerciseTypeDocument,
    "\n  query GetExerciseTypeOptions {\n    exerciseTypes {\n      id\n      name\n    }\n  }\n": typeof types.GetExerciseTypeOptionsDocument,
    "\n  mutation DeleteExerciseType($id: String!) {\n    deleteExerciseType(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteExerciseTypeDocument,
    "\n  fragment ExerciseTypeTable_ExerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.ExerciseTypeTable_ExerciseTypeFragmentDoc,
    "\n  query ExerciseTypes {\n    exerciseTypes {\n      ...ExerciseTypeTable_ExerciseType\n    }\n  }\n": typeof types.ExerciseTypesDocument,
    "\n  fragment ExerciseDetail_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n": typeof types.ExerciseDetail_ExerciseFragmentDoc,
    "\n  query Exercise($slug: String!) {\n    exercise(slug: $slug) {\n      ...ExerciseDetail_Exercise\n    }\n  }\n": typeof types.ExerciseDocument,
    "\n  fragment ExerciseForm_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n    }\n    equipment {\n      id\n    }\n    muscleGroups {\n      id\n    }\n  }\n": typeof types.ExerciseForm_ExerciseFragmentDoc,
    "\n  mutation CreateExercise($input: CreateExerciseInput!) {\n    createExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n": typeof types.CreateExerciseDocument,
    "\n  mutation UpdateExercise($input: UpdateExerciseInput!) {\n    updateExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n": typeof types.UpdateExerciseDocument,
    "\n  query GetExerciseOptions {\n    exerciseOptions {\n      id\n      name\n    }\n  }\n": typeof types.GetExerciseOptionsDocument,
    "\n  fragment ExerciseListItem_Exercise on Exercise {\n    id\n    slug\n    name\n    imagePath\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n  }\n": typeof types.ExerciseListItem_ExerciseFragmentDoc,
    "\n  query Exercises($page: Int, $limit: Int) {\n    exercises(page: $page, limit: $limit) {\n      items {\n        ...ExerciseListItem_Exercise\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.ExercisesDocument,
    "\n  mutation DeleteExercise($id: String!) {\n    deleteExercise(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteExerciseDocument,
    "\n  fragment MuscleGroupForm_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.MuscleGroupForm_MuscleGroupFragmentDoc,
    "\n  mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n    createMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n": typeof types.CreateMuscleGroupDocument,
    "\n  mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n    updateMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n": typeof types.UpdateMuscleGroupDocument,
    "\n  query GetMuscleGroupOptions {\n    muscleGroups {\n      id\n      name\n    }\n  }\n": typeof types.GetMuscleGroupOptionsDocument,
    "\n  mutation DeleteMuscleGroup($id: String!) {\n    deleteMuscleGroup(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteMuscleGroupDocument,
    "\n  fragment MuscleGroupTable_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": typeof types.MuscleGroupTable_MuscleGroupFragmentDoc,
    "\n  query MuscleGroups {\n    muscleGroups {\n      ...MuscleGroupTable_MuscleGroup\n    }\n  }\n": typeof types.MuscleGroupsDocument,
    "\n  fragment NotificationListItem_Notification on Notification {\n    id\n    type\n    title\n    message\n    readAt\n    createdAt\n  }\n": typeof types.NotificationListItem_NotificationFragmentDoc,
    "\n  query MyNotifications($page: Int, $limit: Int) {\n    myNotifications(page: $page, limit: $limit) {\n      items {\n        ...NotificationListItem_Notification\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.MyNotificationsDocument,
    "\n  mutation MarkAllNotificationsAsRead {\n    markAllNotificationsAsRead\n  }\n": typeof types.MarkAllNotificationsAsReadDocument,
    "\n  mutation MarkNotificationAsRead($id: String!) {\n    markNotificationAsRead(id: $id) {\n      id\n      readAt\n    }\n  }\n": typeof types.MarkNotificationAsReadDocument,
    "\n  query MyUnreadNotificationsCount {\n    myUnreadNotificationsCount\n  }\n": typeof types.MyUnreadNotificationsCountDocument,
    "\n  mutation MarkNotificationsAsRead($ids: [String!]!) {\n    markNotificationsAsRead(ids: $ids) {\n      id\n      readAt\n    }\n  }\n": typeof types.MarkNotificationsAsReadDocument,
    "\n  fragment Onboard_Profile on Profile {\n    id\n    username\n    avatarPath\n    heightCm\n    birthday\n    createdAt\n  }\n": typeof types.Onboard_ProfileFragmentDoc,
    "\n  query CheckUsername($username: String!) {\n    checkUsername(username: $username)\n  }\n": typeof types.CheckUsernameDocument,
    "\n  fragment Onboard_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n": typeof types.Onboard_CharacterFragmentDoc,
    "\n  mutation Onboard($input: OnboardInput!) {\n    onboard(input: $input) {\n      profile {\n        ...Onboard_Profile\n      }\n      character {\n        ...Onboard_Character\n      }\n    }\n  }\n": typeof types.OnboardDocument,
    "\n  fragment PaymentDetail_Payment on Payment {\n    status\n    createdAt\n    paidAt\n    updatedAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n": typeof types.PaymentDetail_PaymentFragmentDoc,
    "\n  query PaymentDetail($id: ID!) {\n    myPayment(id: $id) {\n      ...PaymentDetail_Payment\n    }\n  }\n": typeof types.PaymentDetailDocument,
    "\n  fragment PaymentListItem_Payment on Payment {\n    id\n    status\n    createdAt\n    paidAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n": typeof types.PaymentListItem_PaymentFragmentDoc,
    "\n  query MyPayments($page: Int!, $limit: Int!) {\n    myPayments(page: $page, limit: $limit) {\n      items {\n        ...PaymentListItem_Payment\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.MyPaymentsDocument,
    "\n  query PaymentResult($id: ID!) {\n    myPayment(id: $id) {\n      id\n      status\n      paidAt\n      coinPack {\n        id\n        name\n        coins\n      }\n    }\n  }\n": typeof types.PaymentResultDocument,
    "\n  fragment QuestSlotForm_QuestSlot on QuestSlot {\n    id\n    type\n  }\n": typeof types.QuestSlotForm_QuestSlotFragmentDoc,
    "\n  mutation CreateQuestSlot($input: CreateQuestSlotInput!) {\n    createQuestSlot(input: $input) {\n      ...QuestSlotForm_QuestSlot\n    }\n  }\n": typeof types.CreateQuestSlotDocument,
    "\n  mutation DeleteQuestSlot($id: String!) {\n    deleteQuestSlot(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteQuestSlotDocument,
    "\n  fragment QuestSlotTable_QuestSlot on QuestSlot {\n    id\n    type\n    createdAt\n    updatedAt\n  }\n": typeof types.QuestSlotTable_QuestSlotFragmentDoc,
    "\n  query QuestSlots {\n    questSlots {\n      ...QuestSlotTable_QuestSlot\n    }\n  }\n": typeof types.QuestSlotsDocument,
    "\n  fragment QuestDetail_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    createdAt\n    updatedAt\n  }\n": typeof types.QuestDetail_QuestFragmentDoc,
    "\n  query QuestDetail($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestDetail_Quest\n    }\n  }\n": typeof types.QuestDetailDocument,
    "\n  fragment QuestForm_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    exerciseId\n    createdAt\n  }\n": typeof types.QuestForm_QuestFragmentDoc,
    "\n  mutation CreateQuest($input: CreateQuestInput!) {\n    createQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n": typeof types.CreateQuestDocument,
    "\n  mutation UpdateQuest($input: UpdateQuestInput!) {\n    updateQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n": typeof types.UpdateQuestDocument,
    "\n  query Quest($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestForm_Quest\n    }\n  }\n": typeof types.QuestDocument,
    "\n  fragment QuestListItem_Quest on Quest {\n    id\n    slug\n    title\n    type\n    goal\n    targetValue\n    xpReward\n  }\n": typeof types.QuestListItem_QuestFragmentDoc,
    "\n  query Quests($page: Int, $limit: Int) {\n    quests(page: $page, limit: $limit) {\n      items {\n        ...QuestListItem_Quest\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.QuestsDocument,
    "\n  mutation DeleteQuest($id: String!) {\n    deleteQuest(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteQuestDocument,
    "\n  fragment UserQuestListItem_UserQuest on UserQuest {\n    id\n    expiresAt\n    completedAt\n    xpAwarded\n    progress\n    quest {\n      ...QuestListItem_Quest\n    }\n  }\n": typeof types.UserQuestListItem_UserQuestFragmentDoc,
    "\n  query MyQuests {\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n": typeof types.MyQuestsDocument,
    "\n  mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n    createBodyMetric(input: $input) {\n      id\n      weightKg\n      createdAt\n    }\n  }\n": typeof types.CreateBodyMetricDocument,
    "\n  fragment StatisticContent_BodyMetricData on BodyMetricData {\n    id\n    weightKg\n    bmi\n    bodyFatPercent\n    createdAt\n  }\n": typeof types.StatisticContent_BodyMetricDataFragmentDoc,
    "\n  query GetMyBodyMetrics($filter: BodyMetricFilter) {\n    myBodyMetrics(filter: $filter) {\n      ...StatisticContent_BodyMetricData\n    }\n  }\n": typeof types.GetMyBodyMetricsDocument,
    "\n  mutation ReplyMySupportTicket($input: ReplySupportTicketInput!) {\n    replyMySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n": typeof types.ReplyMySupportTicketDocument,
    "\n  mutation ReplySupportTicket($input: ReplySupportTicketInput!) {\n    replySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n": typeof types.ReplySupportTicketDocument,
    "\n  fragment SupportTicketMessage_SupportTicketMessage on SupportTicketMessage {\n    id\n    role\n    message\n    createdAt\n  }\n": typeof types.SupportTicketMessage_SupportTicketMessageFragmentDoc,
    "\n  mutation CloseMySupportTicket($id: ID!) {\n    closeMySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": typeof types.CloseMySupportTicketDocument,
    "\n  fragment SupportTicketDetail_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n    messages {\n      ...SupportTicketMessage_SupportTicketMessage\n    }\n  }\n": typeof types.SupportTicketDetail_SupportTicketFragmentDoc,
    "\n  query MySupportTicketDetail($id: ID!) {\n    mySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": typeof types.MySupportTicketDetailDocument,
    "\n  query SupportTicketDetail($id: ID!) {\n    supportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": typeof types.SupportTicketDetailDocument,
    "\n  mutation ChangeSupportTicketStatus($input: ChangeSupportTicketStatusInput!) {\n    changeSupportTicketStatus(input: $input) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": typeof types.ChangeSupportTicketStatusDocument,
    "\n  fragment SupportTicketForm_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n": typeof types.SupportTicketForm_SupportTicketFragmentDoc,
    "\n  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {\n    createSupportTicket(input: $input) {\n      ...SupportTicketForm_SupportTicket\n    }\n  }\n": typeof types.CreateSupportTicketDocument,
    "\n  fragment SupportTicketListItem_SupportTicket on SupportTicket {\n    id\n    subject\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n": typeof types.SupportTicketListItem_SupportTicketFragmentDoc,
    "\n  query MySupportTickets($page: Int, $limit: Int) {\n    mySupportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.MySupportTicketsDocument,
    "\n  query SupportTickets($page: Int, $limit: Int) {\n    supportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.SupportTicketsDocument,
    "\n  fragment UpdateAvatar_Profile on Profile {\n    id\n    avatarPath\n  }\n": typeof types.UpdateAvatar_ProfileFragmentDoc,
    "\n  mutation UpdateAvatar($avatarPath: String!) {\n    updateAvatar(avatarPath: $avatarPath) {\n      ...UpdateAvatar_Profile\n    }\n  }\n": typeof types.UpdateAvatarDocument,
    "\n  fragment UpdateProfileForm_Profile on Profile {\n    id\n    sex\n    heightCm\n    birthday\n  }\n": typeof types.UpdateProfileForm_ProfileFragmentDoc,
    "\n  mutation UpdateProfile($input: UpdateProfileInput!) {\n    updateProfile(input: $input) {\n      ...UpdateProfileForm_Profile\n    }\n  }\n": typeof types.UpdateProfileDocument,
    "\n  fragment ProfileContent_ProfileData on Profile {\n    id\n    username\n    avatarPath\n    sex\n    heightCm\n    birthday\n    createdAt\n  }\n": typeof types.ProfileContent_ProfileDataFragmentDoc,
    "\n  query GetMyProfile {\n    me {\n      ...ProfileContent_ProfileData\n    }\n  }\n": typeof types.GetMyProfileDocument,
    "\n  query MyAvailableWheelTickets {\n    myAvailableWheelTickets\n  }\n": typeof types.MyAvailableWheelTicketsDocument,
    "\n  fragment WheelSegmentForm_wheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n  }\n": typeof types.WheelSegmentForm_WheelSegmentFragmentDoc,
    "\n  mutation CreateWheelSegment($input: CreateWheelSegmentInput!) {\n    createWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n": typeof types.CreateWheelSegmentDocument,
    "\n  mutation UpdateWheelSegment($input: UpdateWheelSegmentInput!) {\n    updateWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n": typeof types.UpdateWheelSegmentDocument,
    "\n  mutation DeleteWheelSegment($id: String!) {\n    deleteWheelSegment(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteWheelSegmentDocument,
    "\n  fragment WheelSegmentTable_WheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n    createdAt\n  }\n": typeof types.WheelSegmentTable_WheelSegmentFragmentDoc,
    "\n  query WheelSegments {\n    wheelSegments {\n      ...WheelSegmentTable_WheelSegment\n    }\n  }\n": typeof types.WheelSegmentsDocument,
    "\n  mutation SpinWheel {\n    spinWheel {\n      remainingTickets\n      spin {\n        id\n        segment {\n          id\n          amount\n        }\n      }\n    }\n  }\n": typeof types.SpinWheelDocument,
    "\n  fragment WorkoutPlanDetail_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    description\n    imagePath\n    xpReward\n    createdAt\n    updatedAt\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        slug\n        name\n        imagePath\n      }\n    }\n  }\n": typeof types.WorkoutPlanDetail_WorkoutPlanFragmentDoc,
    "\n  query WorkoutPlanDetail($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanDetail_WorkoutPlan\n    }\n  }\n": typeof types.WorkoutPlanDetailDocument,
    "\n  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {\n    id\n    title\n    slug\n    description\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      orderIndex\n    }\n  }\n": typeof types.WorkoutPlanForm_WorkoutPlanFragmentDoc,
    "\n  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {\n    createWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": typeof types.CreateWorkoutPlanDocument,
    "\n  mutation UpdateWorkoutPlan($input: UpdateWorkoutPlanInput!) {\n    updateWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": typeof types.UpdateWorkoutPlanDocument,
    "\n  query WorkoutPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": typeof types.WorkoutPlanDocument,
    "\n  query GetWorkoutPlanOptions {\n    workoutPlanOptions {\n      id\n      title\n    }\n  }\n": typeof types.GetWorkoutPlanOptionsDocument,
    "\n  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n    }\n  }\n": typeof types.WorkoutPlanListItem_WorkoutPlanFragmentDoc,
    "\n  query WorkoutPlans($page: Int, $limit: Int) {\n    workoutPlans(page: $page, limit: $limit) {\n      items {\n        ...WorkoutPlanListItem_WorkoutPlan\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.WorkoutPlansDocument,
    "\n  mutation DeleteWorkoutPlan($id: String!) {\n    deleteWorkoutPlan(id: $id) {\n      id\n    }\n  }\n": typeof types.DeleteWorkoutPlanDocument,
    "\n  query WorkoutSessionHistoryDetail($id: String!) {\n    workoutSession(id: $id) {\n      id\n      startedAt\n      endedAt\n      status\n      xpAwarded\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        id\n        exerciseId\n        setNumber\n        reps\n        weight\n        durationSeconds\n      }\n    }\n  }\n": typeof types.WorkoutSessionHistoryDetailDocument,
    "\n  fragment WorkoutSessionHistoryItem_WorkoutSession on WorkoutSession {\n    id\n    startedAt\n    endedAt\n    status\n    xpAwarded\n    workoutPlan {\n      id\n      title\n    }\n  }\n": typeof types.WorkoutSessionHistoryItem_WorkoutSessionFragmentDoc,
    "\n  query WorkoutSessionsHistory($page: Int, $limit: Int) {\n    workoutSessions(page: $page, limit: $limit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": typeof types.WorkoutSessionsHistoryDocument,
    "\n  fragment WorkoutSessionStart_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        name\n        slug\n        imagePath\n      }\n    }\n  }\n": typeof types.WorkoutSessionStart_WorkoutPlanFragmentDoc,
    "\n  query WorkoutSessionStartPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutSessionStart_WorkoutPlan\n    }\n  }\n": typeof types.WorkoutSessionStartPlanDocument,
    "\n  mutation StartWorkoutSession($input: StartWorkoutSessionInput!) {\n    startWorkoutSession(input: $input) {\n      id\n    }\n  }\n": typeof types.StartWorkoutSessionDocument,
    "\n  query WorkoutSessionPage_Session {\n    activeWorkoutSession {\n      id\n      startedAt\n      xpProgress\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        exerciseId\n        setNumber\n      }\n    }\n  }\n": typeof types.WorkoutSessionPage_SessionDocument,
    "\n  query WorkoutSessionExerciseLastMetrics($input: ExerciseLastMetricsInput!) {\n    myExerciseLastMetrics(input: $input) {\n      weight\n      reps\n      durationSeconds\n    }\n  }\n": typeof types.WorkoutSessionExerciseLastMetricsDocument,
    "\n  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {\n    completeWorkoutSet(input: $input) {\n      id\n    }\n  }\n": typeof types.CompleteWorkoutSetDocument,
    "\n  mutation EndWorkoutSession($input: EndWorkoutSessionInput!) {\n    endWorkoutSession(input: $input) {\n      id\n      status\n    }\n  }\n": typeof types.EndWorkoutSessionDocument,
    "\n  query ActiveWorkoutSessionGuard {\n    activeWorkoutSession {\n      id\n    }\n  }\n": typeof types.ActiveWorkoutSessionGuardDocument,
    "\n  query GetMe {\n    me {\n      id\n      username\n    }\n  }\n": typeof types.GetMeDocument,
    "\n  fragment Pagination on Pagination {\n    page\n    limit\n    totalCount\n    totalPages\n  }\n": typeof types.PaginationFragmentDoc,
};
const documents: Documents = {
    "\n  fragment ExpeditionModel_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n  }\n": types.ExpeditionModel_ExpeditionFragmentDoc,
    "\n  query ActiveExpedition {\n    activeExpedition {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": types.ActiveExpeditionDocument,
    "\n  mutation StartExpedition($locationId: ID!) {\n    startExpedition(locationId: $locationId) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": types.StartExpeditionDocument,
    "\n  mutation ClaimExpedition($id: ID!) {\n    claimExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": types.ClaimExpeditionDocument,
    "\n  mutation CancelExpedition($id: ID!) {\n    cancelExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n": types.CancelExpeditionDocument,
    "\n  fragment ExpeditionEstimate_ExpeditionEstimate on ExpeditionEstimate {\n    duration\n    reward\n    bonusPercent\n    playerLevel\n    requiredLevel\n  }\n": types.ExpeditionEstimate_ExpeditionEstimateFragmentDoc,
    "\n  query ExpeditionEstimate($locationId: ID!) {\n    expeditionEstimate(locationId: $locationId) {\n      ...ExpeditionEstimate_ExpeditionEstimate\n    }\n  }\n": types.ExpeditionEstimateDocument,
    "\n  fragment LocationForm_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n": types.LocationForm_LocationFragmentDoc,
    "\n  mutation CreateLocation($input: CreateLocationInput!) {\n    createLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n": types.CreateLocationDocument,
    "\n  mutation UpdateLocation($input: UpdateLocationInput!) {\n    updateLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n": types.UpdateLocationDocument,
    "\n  mutation DeleteLocation($id: String!) {\n    deleteLocation(id: $id) {\n      id\n    }\n  }\n": types.DeleteLocationDocument,
    "\n  fragment LocationModel_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n": types.LocationModel_LocationFragmentDoc,
    "\n  query Locations {\n    locations {\n      ...LocationModel_Location\n    }\n  }\n": types.LocationsDocument,
    "\n  fragment AccessoryForm_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n": types.AccessoryForm_AccessoryFragmentDoc,
    "\n  mutation CreateAccessory($input: CreateAccessoryInput!) {\n    createAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n": types.CreateAccessoryDocument,
    "\n  mutation UpdateAccessory($input: UpdateAccessoryInput!) {\n    updateAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n": types.UpdateAccessoryDocument,
    "\n  fragment AccessoryListItem_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n": types.AccessoryListItem_AccessoryFragmentDoc,
    "\n  query Accessories($page: Int, $limit: Int) {\n    accessories(page: $page, limit: $limit) {\n      items {\n        ...AccessoryListItem_Accessory\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.AccessoriesDocument,
    "\n  mutation PurchaseAccessory($accessoryId: ID!) {\n    purchaseAccessory(accessoryId: $accessoryId) {\n      balance\n      accessory {\n        id\n        isOwned\n      }\n    }\n  }\n": types.PurchaseAccessoryDocument,
    "\n  mutation DeleteAccessory($id: String!) {\n    deleteAccessory(id: $id) {\n      id\n    }\n  }\n": types.DeleteAccessoryDocument,
    "\n  fragment CatForm_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n": types.CatForm_CatFragmentDoc,
    "\n  mutation CreateCat($input: CreateCatInput!) {\n    createCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n": types.CreateCatDocument,
    "\n  mutation UpdateCat($input: UpdateCatInput!) {\n    updateCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n": types.UpdateCatDocument,
    "\n  fragment CatListItem_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n": types.CatListItem_CatFragmentDoc,
    "\n  query Cats($page: Int, $limit: Int) {\n    cats(page: $page, limit: $limit) {\n      items {\n        ...CatListItem_Cat\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.CatsDocument,
    "\n  mutation PurchaseCat($catId: ID!) {\n    purchaseCat(catId: $catId) {\n      balance\n      cat {\n        id\n        isOwned\n      }\n    }\n  }\n": types.PurchaseCatDocument,
    "\n  mutation DeleteCat($id: String!) {\n    deleteCat(id: $id) {\n      id\n    }\n  }\n": types.DeleteCatDocument,
    "\n  fragment CharacterPreview_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n": types.CharacterPreview_CharacterFragmentDoc,
    "\n  query CharacterBuilder {\n    characterOptions {\n      cats {\n        id\n        name\n        imgPath\n      }\n      accessories {\n        id\n        name\n        imgPath\n      }\n    }\n    character {\n      ...CharacterPreview_Character\n    }\n  }\n": types.CharacterBuilderDocument,
    "\n  mutation UpdateCharacter($input: UpdateCharacterInput!) {\n    updateCharacter(input: $input) {\n      ...CharacterPreview_Character\n    }\n  }\n": types.UpdateCharacterDocument,
    "\n  fragment CharacterSummary_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n    xpProgress {\n      currentXp\n      level\n      nextLevelXp\n    }\n  }\n": types.CharacterSummary_CharacterFragmentDoc,
    "\n  query Character {\n    character {\n      ...CharacterSummary_Character\n    }\n  }\n": types.CharacterDocument,
    "\n  fragment XpLevelForm_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n": types.XpLevelForm_XpLevelFragmentDoc,
    "\n  mutation CreateXpLevel($input: CreateXpLevelInput!) {\n    createXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n": types.CreateXpLevelDocument,
    "\n  mutation UpdateXpLevel($input: UpdateXpLevelInput!) {\n    updateXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n": types.UpdateXpLevelDocument,
    "\n  mutation DeleteLastXpLevel {\n    deleteLastXpLevel {\n      level\n      xpRequired\n    }\n  }\n": types.DeleteLastXpLevelDocument,
    "\n  fragment XpLevelTable_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n": types.XpLevelTable_XpLevelFragmentDoc,
    "\n  query XpLevels {\n    xpLevels {\n      ...XpLevelTable_XpLevel\n    }\n  }\n": types.XpLevelsDocument,
    "\n  query CoinBalance {\n    me {\n      id\n      balance\n    }\n  }\n": types.CoinBalanceDocument,
    "\n  fragment CoinPackForm_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n": types.CoinPackForm_CoinPackFragmentDoc,
    "\n  mutation CreateCoinPack($input: CreateCoinPackInput!) {\n    createCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n": types.CreateCoinPackDocument,
    "\n  mutation UpdateCoinPack($input: UpdateCoinPackInput!) {\n    updateCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n": types.UpdateCoinPackDocument,
    "\n  fragment CoinPackListItem_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n": types.CoinPackListItem_CoinPackFragmentDoc,
    "\n  query CoinPacks($page: Int, $limit: Int) {\n    coinPacks(page: $page, limit: $limit) {\n      items {\n        ...CoinPackListItem_CoinPack\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.CoinPacksDocument,
    "\n  mutation CreateCoinPackPayment($input: CreateCoinPackPaymentInput!) {\n    createCoinPackPayment(input: $input) {\n      paymentId\n      checkoutUrl\n    }\n  }\n": types.CreateCoinPackPaymentDocument,
    "\n  mutation DeleteCoinPack($id: String!) {\n    deleteCoinPack(id: $id) {\n      id\n    }\n  }\n": types.DeleteCoinPackDocument,
    "\n  fragment CoinTransactionListItem_CoinTransaction on CoinTransaction {\n    id\n    amount\n    type\n    createdAt\n    paymentId\n    note\n    purchase {\n      itemType\n      cat {\n        id\n        name\n      }\n      accessory {\n        id\n        name\n      }\n    }\n    expedition {\n      id\n      location {\n        id\n        name\n      }\n    }\n  }\n": types.CoinTransactionListItem_CoinTransactionFragmentDoc,
    "\n  query MyCoinTransactions($page: Int!, $limit: Int!) {\n    myCoinTransactions(page: $page, limit: $limit) {\n      items {\n        ...CoinTransactionListItem_CoinTransaction\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.MyCoinTransactionsDocument,
    "\n  mutation AdjustUserCoins($input: AdjustUserCoinsInput!) {\n    adjustUserCoins(input: $input) {\n      id\n      amount\n      note\n    }\n  }\n": types.AdjustUserCoinsDocument,
    "\n  fragment CoinUserTable_Profile on Profile {\n    id\n    username\n    balance\n  }\n": types.CoinUserTable_ProfileFragmentDoc,
    "\n  query CoinUsers($page: Int!, $limit: Int!) {\n    users(page: $page, limit: $limit) {\n      items {\n        ...CoinUserTable_Profile\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.CoinUsersDocument,
    "\n  fragment DashboardExpedition_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n    location {\n      id\n      name\n    }\n  }\n": types.DashboardExpedition_ExpeditionFragmentDoc,
    "\n  query Dashboard($sessionsLimit: Int!) {\n    character {\n      ...CharacterSummary_Character\n    }\n    activeExpedition {\n      ...DashboardExpedition_Expedition\n    }\n    activeWorkoutSession {\n      id\n      startedAt\n      workoutPlan {\n        id\n        title\n      }\n    }\n    workoutSessions(page: 1, limit: $sessionsLimit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n    myBodyMetrics(filter: {}) {\n      ...StatisticContent_BodyMetricData\n    }\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n": types.DashboardDocument,
    "\n  fragment EquipmentForm_equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.EquipmentForm_EquipmentFragmentDoc,
    "\n  mutation CreateEquipment($input: CreateEquipmentInput!) {\n    createEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n": types.CreateEquipmentDocument,
    "\n  mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n    updateEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n": types.UpdateEquipmentDocument,
    "\n  query GetEquipmentOptions {\n    equipments {\n      id\n      name\n    }\n  }\n": types.GetEquipmentOptionsDocument,
    "\n  mutation DeleteEquipment($id: String!) {\n    deleteEquipment(id: $id) {\n      id\n    }\n  }\n": types.DeleteEquipmentDocument,
    "\n  fragment EquipmentTable_Equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.EquipmentTable_EquipmentFragmentDoc,
    "\n  query Equipments {\n    equipments {\n      ...EquipmentTable_Equipment\n    }\n  }\n": types.EquipmentsDocument,
    "\n  fragment ExerciseTypeForm_exerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.ExerciseTypeForm_ExerciseTypeFragmentDoc,
    "\n  mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n    createExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n": types.CreateExerciseTypeDocument,
    "\n  mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n    updateExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n": types.UpdateExerciseTypeDocument,
    "\n  query GetExerciseTypeOptions {\n    exerciseTypes {\n      id\n      name\n    }\n  }\n": types.GetExerciseTypeOptionsDocument,
    "\n  mutation DeleteExerciseType($id: String!) {\n    deleteExerciseType(id: $id) {\n      id\n    }\n  }\n": types.DeleteExerciseTypeDocument,
    "\n  fragment ExerciseTypeTable_ExerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.ExerciseTypeTable_ExerciseTypeFragmentDoc,
    "\n  query ExerciseTypes {\n    exerciseTypes {\n      ...ExerciseTypeTable_ExerciseType\n    }\n  }\n": types.ExerciseTypesDocument,
    "\n  fragment ExerciseDetail_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n": types.ExerciseDetail_ExerciseFragmentDoc,
    "\n  query Exercise($slug: String!) {\n    exercise(slug: $slug) {\n      ...ExerciseDetail_Exercise\n    }\n  }\n": types.ExerciseDocument,
    "\n  fragment ExerciseForm_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n    }\n    equipment {\n      id\n    }\n    muscleGroups {\n      id\n    }\n  }\n": types.ExerciseForm_ExerciseFragmentDoc,
    "\n  mutation CreateExercise($input: CreateExerciseInput!) {\n    createExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n": types.CreateExerciseDocument,
    "\n  mutation UpdateExercise($input: UpdateExerciseInput!) {\n    updateExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n": types.UpdateExerciseDocument,
    "\n  query GetExerciseOptions {\n    exerciseOptions {\n      id\n      name\n    }\n  }\n": types.GetExerciseOptionsDocument,
    "\n  fragment ExerciseListItem_Exercise on Exercise {\n    id\n    slug\n    name\n    imagePath\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n  }\n": types.ExerciseListItem_ExerciseFragmentDoc,
    "\n  query Exercises($page: Int, $limit: Int) {\n    exercises(page: $page, limit: $limit) {\n      items {\n        ...ExerciseListItem_Exercise\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.ExercisesDocument,
    "\n  mutation DeleteExercise($id: String!) {\n    deleteExercise(id: $id) {\n      id\n    }\n  }\n": types.DeleteExerciseDocument,
    "\n  fragment MuscleGroupForm_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.MuscleGroupForm_MuscleGroupFragmentDoc,
    "\n  mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n    createMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n": types.CreateMuscleGroupDocument,
    "\n  mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n    updateMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n": types.UpdateMuscleGroupDocument,
    "\n  query GetMuscleGroupOptions {\n    muscleGroups {\n      id\n      name\n    }\n  }\n": types.GetMuscleGroupOptionsDocument,
    "\n  mutation DeleteMuscleGroup($id: String!) {\n    deleteMuscleGroup(id: $id) {\n      id\n    }\n  }\n": types.DeleteMuscleGroupDocument,
    "\n  fragment MuscleGroupTable_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n": types.MuscleGroupTable_MuscleGroupFragmentDoc,
    "\n  query MuscleGroups {\n    muscleGroups {\n      ...MuscleGroupTable_MuscleGroup\n    }\n  }\n": types.MuscleGroupsDocument,
    "\n  fragment NotificationListItem_Notification on Notification {\n    id\n    type\n    title\n    message\n    readAt\n    createdAt\n  }\n": types.NotificationListItem_NotificationFragmentDoc,
    "\n  query MyNotifications($page: Int, $limit: Int) {\n    myNotifications(page: $page, limit: $limit) {\n      items {\n        ...NotificationListItem_Notification\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.MyNotificationsDocument,
    "\n  mutation MarkAllNotificationsAsRead {\n    markAllNotificationsAsRead\n  }\n": types.MarkAllNotificationsAsReadDocument,
    "\n  mutation MarkNotificationAsRead($id: String!) {\n    markNotificationAsRead(id: $id) {\n      id\n      readAt\n    }\n  }\n": types.MarkNotificationAsReadDocument,
    "\n  query MyUnreadNotificationsCount {\n    myUnreadNotificationsCount\n  }\n": types.MyUnreadNotificationsCountDocument,
    "\n  mutation MarkNotificationsAsRead($ids: [String!]!) {\n    markNotificationsAsRead(ids: $ids) {\n      id\n      readAt\n    }\n  }\n": types.MarkNotificationsAsReadDocument,
    "\n  fragment Onboard_Profile on Profile {\n    id\n    username\n    avatarPath\n    heightCm\n    birthday\n    createdAt\n  }\n": types.Onboard_ProfileFragmentDoc,
    "\n  query CheckUsername($username: String!) {\n    checkUsername(username: $username)\n  }\n": types.CheckUsernameDocument,
    "\n  fragment Onboard_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n": types.Onboard_CharacterFragmentDoc,
    "\n  mutation Onboard($input: OnboardInput!) {\n    onboard(input: $input) {\n      profile {\n        ...Onboard_Profile\n      }\n      character {\n        ...Onboard_Character\n      }\n    }\n  }\n": types.OnboardDocument,
    "\n  fragment PaymentDetail_Payment on Payment {\n    status\n    createdAt\n    paidAt\n    updatedAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n": types.PaymentDetail_PaymentFragmentDoc,
    "\n  query PaymentDetail($id: ID!) {\n    myPayment(id: $id) {\n      ...PaymentDetail_Payment\n    }\n  }\n": types.PaymentDetailDocument,
    "\n  fragment PaymentListItem_Payment on Payment {\n    id\n    status\n    createdAt\n    paidAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n": types.PaymentListItem_PaymentFragmentDoc,
    "\n  query MyPayments($page: Int!, $limit: Int!) {\n    myPayments(page: $page, limit: $limit) {\n      items {\n        ...PaymentListItem_Payment\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.MyPaymentsDocument,
    "\n  query PaymentResult($id: ID!) {\n    myPayment(id: $id) {\n      id\n      status\n      paidAt\n      coinPack {\n        id\n        name\n        coins\n      }\n    }\n  }\n": types.PaymentResultDocument,
    "\n  fragment QuestSlotForm_QuestSlot on QuestSlot {\n    id\n    type\n  }\n": types.QuestSlotForm_QuestSlotFragmentDoc,
    "\n  mutation CreateQuestSlot($input: CreateQuestSlotInput!) {\n    createQuestSlot(input: $input) {\n      ...QuestSlotForm_QuestSlot\n    }\n  }\n": types.CreateQuestSlotDocument,
    "\n  mutation DeleteQuestSlot($id: String!) {\n    deleteQuestSlot(id: $id) {\n      id\n    }\n  }\n": types.DeleteQuestSlotDocument,
    "\n  fragment QuestSlotTable_QuestSlot on QuestSlot {\n    id\n    type\n    createdAt\n    updatedAt\n  }\n": types.QuestSlotTable_QuestSlotFragmentDoc,
    "\n  query QuestSlots {\n    questSlots {\n      ...QuestSlotTable_QuestSlot\n    }\n  }\n": types.QuestSlotsDocument,
    "\n  fragment QuestDetail_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    createdAt\n    updatedAt\n  }\n": types.QuestDetail_QuestFragmentDoc,
    "\n  query QuestDetail($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestDetail_Quest\n    }\n  }\n": types.QuestDetailDocument,
    "\n  fragment QuestForm_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    exerciseId\n    createdAt\n  }\n": types.QuestForm_QuestFragmentDoc,
    "\n  mutation CreateQuest($input: CreateQuestInput!) {\n    createQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n": types.CreateQuestDocument,
    "\n  mutation UpdateQuest($input: UpdateQuestInput!) {\n    updateQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n": types.UpdateQuestDocument,
    "\n  query Quest($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestForm_Quest\n    }\n  }\n": types.QuestDocument,
    "\n  fragment QuestListItem_Quest on Quest {\n    id\n    slug\n    title\n    type\n    goal\n    targetValue\n    xpReward\n  }\n": types.QuestListItem_QuestFragmentDoc,
    "\n  query Quests($page: Int, $limit: Int) {\n    quests(page: $page, limit: $limit) {\n      items {\n        ...QuestListItem_Quest\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.QuestsDocument,
    "\n  mutation DeleteQuest($id: String!) {\n    deleteQuest(id: $id) {\n      id\n    }\n  }\n": types.DeleteQuestDocument,
    "\n  fragment UserQuestListItem_UserQuest on UserQuest {\n    id\n    expiresAt\n    completedAt\n    xpAwarded\n    progress\n    quest {\n      ...QuestListItem_Quest\n    }\n  }\n": types.UserQuestListItem_UserQuestFragmentDoc,
    "\n  query MyQuests {\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n": types.MyQuestsDocument,
    "\n  mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n    createBodyMetric(input: $input) {\n      id\n      weightKg\n      createdAt\n    }\n  }\n": types.CreateBodyMetricDocument,
    "\n  fragment StatisticContent_BodyMetricData on BodyMetricData {\n    id\n    weightKg\n    bmi\n    bodyFatPercent\n    createdAt\n  }\n": types.StatisticContent_BodyMetricDataFragmentDoc,
    "\n  query GetMyBodyMetrics($filter: BodyMetricFilter) {\n    myBodyMetrics(filter: $filter) {\n      ...StatisticContent_BodyMetricData\n    }\n  }\n": types.GetMyBodyMetricsDocument,
    "\n  mutation ReplyMySupportTicket($input: ReplySupportTicketInput!) {\n    replyMySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n": types.ReplyMySupportTicketDocument,
    "\n  mutation ReplySupportTicket($input: ReplySupportTicketInput!) {\n    replySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n": types.ReplySupportTicketDocument,
    "\n  fragment SupportTicketMessage_SupportTicketMessage on SupportTicketMessage {\n    id\n    role\n    message\n    createdAt\n  }\n": types.SupportTicketMessage_SupportTicketMessageFragmentDoc,
    "\n  mutation CloseMySupportTicket($id: ID!) {\n    closeMySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": types.CloseMySupportTicketDocument,
    "\n  fragment SupportTicketDetail_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n    messages {\n      ...SupportTicketMessage_SupportTicketMessage\n    }\n  }\n": types.SupportTicketDetail_SupportTicketFragmentDoc,
    "\n  query MySupportTicketDetail($id: ID!) {\n    mySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": types.MySupportTicketDetailDocument,
    "\n  query SupportTicketDetail($id: ID!) {\n    supportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": types.SupportTicketDetailDocument,
    "\n  mutation ChangeSupportTicketStatus($input: ChangeSupportTicketStatusInput!) {\n    changeSupportTicketStatus(input: $input) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n": types.ChangeSupportTicketStatusDocument,
    "\n  fragment SupportTicketForm_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n": types.SupportTicketForm_SupportTicketFragmentDoc,
    "\n  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {\n    createSupportTicket(input: $input) {\n      ...SupportTicketForm_SupportTicket\n    }\n  }\n": types.CreateSupportTicketDocument,
    "\n  fragment SupportTicketListItem_SupportTicket on SupportTicket {\n    id\n    subject\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n": types.SupportTicketListItem_SupportTicketFragmentDoc,
    "\n  query MySupportTickets($page: Int, $limit: Int) {\n    mySupportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.MySupportTicketsDocument,
    "\n  query SupportTickets($page: Int, $limit: Int) {\n    supportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.SupportTicketsDocument,
    "\n  fragment UpdateAvatar_Profile on Profile {\n    id\n    avatarPath\n  }\n": types.UpdateAvatar_ProfileFragmentDoc,
    "\n  mutation UpdateAvatar($avatarPath: String!) {\n    updateAvatar(avatarPath: $avatarPath) {\n      ...UpdateAvatar_Profile\n    }\n  }\n": types.UpdateAvatarDocument,
    "\n  fragment UpdateProfileForm_Profile on Profile {\n    id\n    sex\n    heightCm\n    birthday\n  }\n": types.UpdateProfileForm_ProfileFragmentDoc,
    "\n  mutation UpdateProfile($input: UpdateProfileInput!) {\n    updateProfile(input: $input) {\n      ...UpdateProfileForm_Profile\n    }\n  }\n": types.UpdateProfileDocument,
    "\n  fragment ProfileContent_ProfileData on Profile {\n    id\n    username\n    avatarPath\n    sex\n    heightCm\n    birthday\n    createdAt\n  }\n": types.ProfileContent_ProfileDataFragmentDoc,
    "\n  query GetMyProfile {\n    me {\n      ...ProfileContent_ProfileData\n    }\n  }\n": types.GetMyProfileDocument,
    "\n  query MyAvailableWheelTickets {\n    myAvailableWheelTickets\n  }\n": types.MyAvailableWheelTicketsDocument,
    "\n  fragment WheelSegmentForm_wheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n  }\n": types.WheelSegmentForm_WheelSegmentFragmentDoc,
    "\n  mutation CreateWheelSegment($input: CreateWheelSegmentInput!) {\n    createWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n": types.CreateWheelSegmentDocument,
    "\n  mutation UpdateWheelSegment($input: UpdateWheelSegmentInput!) {\n    updateWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n": types.UpdateWheelSegmentDocument,
    "\n  mutation DeleteWheelSegment($id: String!) {\n    deleteWheelSegment(id: $id) {\n      id\n    }\n  }\n": types.DeleteWheelSegmentDocument,
    "\n  fragment WheelSegmentTable_WheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n    createdAt\n  }\n": types.WheelSegmentTable_WheelSegmentFragmentDoc,
    "\n  query WheelSegments {\n    wheelSegments {\n      ...WheelSegmentTable_WheelSegment\n    }\n  }\n": types.WheelSegmentsDocument,
    "\n  mutation SpinWheel {\n    spinWheel {\n      remainingTickets\n      spin {\n        id\n        segment {\n          id\n          amount\n        }\n      }\n    }\n  }\n": types.SpinWheelDocument,
    "\n  fragment WorkoutPlanDetail_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    description\n    imagePath\n    xpReward\n    createdAt\n    updatedAt\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        slug\n        name\n        imagePath\n      }\n    }\n  }\n": types.WorkoutPlanDetail_WorkoutPlanFragmentDoc,
    "\n  query WorkoutPlanDetail($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanDetail_WorkoutPlan\n    }\n  }\n": types.WorkoutPlanDetailDocument,
    "\n  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {\n    id\n    title\n    slug\n    description\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      orderIndex\n    }\n  }\n": types.WorkoutPlanForm_WorkoutPlanFragmentDoc,
    "\n  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {\n    createWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": types.CreateWorkoutPlanDocument,
    "\n  mutation UpdateWorkoutPlan($input: UpdateWorkoutPlanInput!) {\n    updateWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": types.UpdateWorkoutPlanDocument,
    "\n  query WorkoutPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n": types.WorkoutPlanDocument,
    "\n  query GetWorkoutPlanOptions {\n    workoutPlanOptions {\n      id\n      title\n    }\n  }\n": types.GetWorkoutPlanOptionsDocument,
    "\n  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n    }\n  }\n": types.WorkoutPlanListItem_WorkoutPlanFragmentDoc,
    "\n  query WorkoutPlans($page: Int, $limit: Int) {\n    workoutPlans(page: $page, limit: $limit) {\n      items {\n        ...WorkoutPlanListItem_WorkoutPlan\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.WorkoutPlansDocument,
    "\n  mutation DeleteWorkoutPlan($id: String!) {\n    deleteWorkoutPlan(id: $id) {\n      id\n    }\n  }\n": types.DeleteWorkoutPlanDocument,
    "\n  query WorkoutSessionHistoryDetail($id: String!) {\n    workoutSession(id: $id) {\n      id\n      startedAt\n      endedAt\n      status\n      xpAwarded\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        id\n        exerciseId\n        setNumber\n        reps\n        weight\n        durationSeconds\n      }\n    }\n  }\n": types.WorkoutSessionHistoryDetailDocument,
    "\n  fragment WorkoutSessionHistoryItem_WorkoutSession on WorkoutSession {\n    id\n    startedAt\n    endedAt\n    status\n    xpAwarded\n    workoutPlan {\n      id\n      title\n    }\n  }\n": types.WorkoutSessionHistoryItem_WorkoutSessionFragmentDoc,
    "\n  query WorkoutSessionsHistory($page: Int, $limit: Int) {\n    workoutSessions(page: $page, limit: $limit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n": types.WorkoutSessionsHistoryDocument,
    "\n  fragment WorkoutSessionStart_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        name\n        slug\n        imagePath\n      }\n    }\n  }\n": types.WorkoutSessionStart_WorkoutPlanFragmentDoc,
    "\n  query WorkoutSessionStartPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutSessionStart_WorkoutPlan\n    }\n  }\n": types.WorkoutSessionStartPlanDocument,
    "\n  mutation StartWorkoutSession($input: StartWorkoutSessionInput!) {\n    startWorkoutSession(input: $input) {\n      id\n    }\n  }\n": types.StartWorkoutSessionDocument,
    "\n  query WorkoutSessionPage_Session {\n    activeWorkoutSession {\n      id\n      startedAt\n      xpProgress\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        exerciseId\n        setNumber\n      }\n    }\n  }\n": types.WorkoutSessionPage_SessionDocument,
    "\n  query WorkoutSessionExerciseLastMetrics($input: ExerciseLastMetricsInput!) {\n    myExerciseLastMetrics(input: $input) {\n      weight\n      reps\n      durationSeconds\n    }\n  }\n": types.WorkoutSessionExerciseLastMetricsDocument,
    "\n  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {\n    completeWorkoutSet(input: $input) {\n      id\n    }\n  }\n": types.CompleteWorkoutSetDocument,
    "\n  mutation EndWorkoutSession($input: EndWorkoutSessionInput!) {\n    endWorkoutSession(input: $input) {\n      id\n      status\n    }\n  }\n": types.EndWorkoutSessionDocument,
    "\n  query ActiveWorkoutSessionGuard {\n    activeWorkoutSession {\n      id\n    }\n  }\n": types.ActiveWorkoutSessionGuardDocument,
    "\n  query GetMe {\n    me {\n      id\n      username\n    }\n  }\n": types.GetMeDocument,
    "\n  fragment Pagination on Pagination {\n    page\n    limit\n    totalCount\n    totalPages\n  }\n": types.PaginationFragmentDoc,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExpeditionModel_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n  }\n"): (typeof documents)["\n  fragment ExpeditionModel_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ActiveExpedition {\n    activeExpedition {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"): (typeof documents)["\n  query ActiveExpedition {\n    activeExpedition {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartExpedition($locationId: ID!) {\n    startExpedition(locationId: $locationId) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"): (typeof documents)["\n  mutation StartExpedition($locationId: ID!) {\n    startExpedition(locationId: $locationId) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ClaimExpedition($id: ID!) {\n    claimExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"): (typeof documents)["\n  mutation ClaimExpedition($id: ID!) {\n    claimExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CancelExpedition($id: ID!) {\n    cancelExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"): (typeof documents)["\n  mutation CancelExpedition($id: ID!) {\n    cancelExpedition(id: $id) {\n      ...ExpeditionModel_Expedition\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExpeditionEstimate_ExpeditionEstimate on ExpeditionEstimate {\n    duration\n    reward\n    bonusPercent\n    playerLevel\n    requiredLevel\n  }\n"): (typeof documents)["\n  fragment ExpeditionEstimate_ExpeditionEstimate on ExpeditionEstimate {\n    duration\n    reward\n    bonusPercent\n    playerLevel\n    requiredLevel\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ExpeditionEstimate($locationId: ID!) {\n    expeditionEstimate(locationId: $locationId) {\n      ...ExpeditionEstimate_ExpeditionEstimate\n    }\n  }\n"): (typeof documents)["\n  query ExpeditionEstimate($locationId: ID!) {\n    expeditionEstimate(locationId: $locationId) {\n      ...ExpeditionEstimate_ExpeditionEstimate\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment LocationForm_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment LocationForm_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateLocation($input: CreateLocationInput!) {\n    createLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n"): (typeof documents)["\n  mutation CreateLocation($input: CreateLocationInput!) {\n    createLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateLocation($input: UpdateLocationInput!) {\n    updateLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateLocation($input: UpdateLocationInput!) {\n    updateLocation(input: $input) {\n      ...LocationForm_Location\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteLocation($id: String!) {\n    deleteLocation(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteLocation($id: String!) {\n    deleteLocation(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment LocationModel_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment LocationModel_Location on Location {\n    id\n    name\n    description\n    positionX\n    positionY\n    positionZ\n    baseDuration\n    baseReward\n    requiredLevel\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Locations {\n    locations {\n      ...LocationModel_Location\n    }\n  }\n"): (typeof documents)["\n  query Locations {\n    locations {\n      ...LocationModel_Location\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment AccessoryForm_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment AccessoryForm_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateAccessory($input: CreateAccessoryInput!) {\n    createAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n"): (typeof documents)["\n  mutation CreateAccessory($input: CreateAccessoryInput!) {\n    createAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateAccessory($input: UpdateAccessoryInput!) {\n    updateAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateAccessory($input: UpdateAccessoryInput!) {\n    updateAccessory(input: $input) {\n      ...AccessoryForm_Accessory\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment AccessoryListItem_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment AccessoryListItem_Accessory on Accessory {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Accessories($page: Int, $limit: Int) {\n    accessories(page: $page, limit: $limit) {\n      items {\n        ...AccessoryListItem_Accessory\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query Accessories($page: Int, $limit: Int) {\n    accessories(page: $page, limit: $limit) {\n      items {\n        ...AccessoryListItem_Accessory\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PurchaseAccessory($accessoryId: ID!) {\n    purchaseAccessory(accessoryId: $accessoryId) {\n      balance\n      accessory {\n        id\n        isOwned\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation PurchaseAccessory($accessoryId: ID!) {\n    purchaseAccessory(accessoryId: $accessoryId) {\n      balance\n      accessory {\n        id\n        isOwned\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteAccessory($id: String!) {\n    deleteAccessory(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteAccessory($id: String!) {\n    deleteAccessory(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CatForm_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment CatForm_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCat($input: CreateCatInput!) {\n    createCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n"): (typeof documents)["\n  mutation CreateCat($input: CreateCatInput!) {\n    createCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCat($input: UpdateCatInput!) {\n    updateCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCat($input: UpdateCatInput!) {\n    updateCat(input: $input) {\n      ...CatForm_Cat\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CatListItem_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment CatListItem_Cat on Cat {\n    id\n    name\n    imgPath\n    price\n    isOwned\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Cats($page: Int, $limit: Int) {\n    cats(page: $page, limit: $limit) {\n      items {\n        ...CatListItem_Cat\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query Cats($page: Int, $limit: Int) {\n    cats(page: $page, limit: $limit) {\n      items {\n        ...CatListItem_Cat\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation PurchaseCat($catId: ID!) {\n    purchaseCat(catId: $catId) {\n      balance\n      cat {\n        id\n        isOwned\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation PurchaseCat($catId: ID!) {\n    purchaseCat(catId: $catId) {\n      balance\n      cat {\n        id\n        isOwned\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteCat($id: String!) {\n    deleteCat(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteCat($id: String!) {\n    deleteCat(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CharacterPreview_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n"): (typeof documents)["\n  fragment CharacterPreview_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CharacterBuilder {\n    characterOptions {\n      cats {\n        id\n        name\n        imgPath\n      }\n      accessories {\n        id\n        name\n        imgPath\n      }\n    }\n    character {\n      ...CharacterPreview_Character\n    }\n  }\n"): (typeof documents)["\n  query CharacterBuilder {\n    characterOptions {\n      cats {\n        id\n        name\n        imgPath\n      }\n      accessories {\n        id\n        name\n        imgPath\n      }\n    }\n    character {\n      ...CharacterPreview_Character\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCharacter($input: UpdateCharacterInput!) {\n    updateCharacter(input: $input) {\n      ...CharacterPreview_Character\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCharacter($input: UpdateCharacterInput!) {\n    updateCharacter(input: $input) {\n      ...CharacterPreview_Character\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CharacterSummary_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n    xpProgress {\n      currentXp\n      level\n      nextLevelXp\n    }\n  }\n"): (typeof documents)["\n  fragment CharacterSummary_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n    xpProgress {\n      currentXp\n      level\n      nextLevelXp\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Character {\n    character {\n      ...CharacterSummary_Character\n    }\n  }\n"): (typeof documents)["\n  query Character {\n    character {\n      ...CharacterSummary_Character\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment XpLevelForm_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n"): (typeof documents)["\n  fragment XpLevelForm_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateXpLevel($input: CreateXpLevelInput!) {\n    createXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n"): (typeof documents)["\n  mutation CreateXpLevel($input: CreateXpLevelInput!) {\n    createXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateXpLevel($input: UpdateXpLevelInput!) {\n    updateXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateXpLevel($input: UpdateXpLevelInput!) {\n    updateXpLevel(input: $input) {\n      ...XpLevelForm_XpLevel\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteLastXpLevel {\n    deleteLastXpLevel {\n      level\n      xpRequired\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteLastXpLevel {\n    deleteLastXpLevel {\n      level\n      xpRequired\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment XpLevelTable_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n"): (typeof documents)["\n  fragment XpLevelTable_XpLevel on XpLevel {\n    level\n    xpRequired\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query XpLevels {\n    xpLevels {\n      ...XpLevelTable_XpLevel\n    }\n  }\n"): (typeof documents)["\n  query XpLevels {\n    xpLevels {\n      ...XpLevelTable_XpLevel\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CoinBalance {\n    me {\n      id\n      balance\n    }\n  }\n"): (typeof documents)["\n  query CoinBalance {\n    me {\n      id\n      balance\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CoinPackForm_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment CoinPackForm_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCoinPack($input: CreateCoinPackInput!) {\n    createCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n"): (typeof documents)["\n  mutation CreateCoinPack($input: CreateCoinPackInput!) {\n    createCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateCoinPack($input: UpdateCoinPackInput!) {\n    updateCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateCoinPack($input: UpdateCoinPackInput!) {\n    updateCoinPack(input: $input) {\n      ...CoinPackForm_CoinPack\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CoinPackListItem_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment CoinPackListItem_CoinPack on CoinPack {\n    id\n    name\n    imgPath\n    coins\n    price\n    currency\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CoinPacks($page: Int, $limit: Int) {\n    coinPacks(page: $page, limit: $limit) {\n      items {\n        ...CoinPackListItem_CoinPack\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query CoinPacks($page: Int, $limit: Int) {\n    coinPacks(page: $page, limit: $limit) {\n      items {\n        ...CoinPackListItem_CoinPack\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCoinPackPayment($input: CreateCoinPackPaymentInput!) {\n    createCoinPackPayment(input: $input) {\n      paymentId\n      checkoutUrl\n    }\n  }\n"): (typeof documents)["\n  mutation CreateCoinPackPayment($input: CreateCoinPackPaymentInput!) {\n    createCoinPackPayment(input: $input) {\n      paymentId\n      checkoutUrl\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteCoinPack($id: String!) {\n    deleteCoinPack(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteCoinPack($id: String!) {\n    deleteCoinPack(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CoinTransactionListItem_CoinTransaction on CoinTransaction {\n    id\n    amount\n    type\n    createdAt\n    paymentId\n    note\n    purchase {\n      itemType\n      cat {\n        id\n        name\n      }\n      accessory {\n        id\n        name\n      }\n    }\n    expedition {\n      id\n      location {\n        id\n        name\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment CoinTransactionListItem_CoinTransaction on CoinTransaction {\n    id\n    amount\n    type\n    createdAt\n    paymentId\n    note\n    purchase {\n      itemType\n      cat {\n        id\n        name\n      }\n      accessory {\n        id\n        name\n      }\n    }\n    expedition {\n      id\n      location {\n        id\n        name\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyCoinTransactions($page: Int!, $limit: Int!) {\n    myCoinTransactions(page: $page, limit: $limit) {\n      items {\n        ...CoinTransactionListItem_CoinTransaction\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyCoinTransactions($page: Int!, $limit: Int!) {\n    myCoinTransactions(page: $page, limit: $limit) {\n      items {\n        ...CoinTransactionListItem_CoinTransaction\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AdjustUserCoins($input: AdjustUserCoinsInput!) {\n    adjustUserCoins(input: $input) {\n      id\n      amount\n      note\n    }\n  }\n"): (typeof documents)["\n  mutation AdjustUserCoins($input: AdjustUserCoinsInput!) {\n    adjustUserCoins(input: $input) {\n      id\n      amount\n      note\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CoinUserTable_Profile on Profile {\n    id\n    username\n    balance\n  }\n"): (typeof documents)["\n  fragment CoinUserTable_Profile on Profile {\n    id\n    username\n    balance\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CoinUsers($page: Int!, $limit: Int!) {\n    users(page: $page, limit: $limit) {\n      items {\n        ...CoinUserTable_Profile\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query CoinUsers($page: Int!, $limit: Int!) {\n    users(page: $page, limit: $limit) {\n      items {\n        ...CoinUserTable_Profile\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment DashboardExpedition_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n    location {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  fragment DashboardExpedition_Expedition on Expedition {\n    id\n    locationId\n    startedAt\n    readyAt\n    reward\n    location {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Dashboard($sessionsLimit: Int!) {\n    character {\n      ...CharacterSummary_Character\n    }\n    activeExpedition {\n      ...DashboardExpedition_Expedition\n    }\n    activeWorkoutSession {\n      id\n      startedAt\n      workoutPlan {\n        id\n        title\n      }\n    }\n    workoutSessions(page: 1, limit: $sessionsLimit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n    myBodyMetrics(filter: {}) {\n      ...StatisticContent_BodyMetricData\n    }\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n"): (typeof documents)["\n  query Dashboard($sessionsLimit: Int!) {\n    character {\n      ...CharacterSummary_Character\n    }\n    activeExpedition {\n      ...DashboardExpedition_Expedition\n    }\n    activeWorkoutSession {\n      id\n      startedAt\n      workoutPlan {\n        id\n        title\n      }\n    }\n    workoutSessions(page: 1, limit: $sessionsLimit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n    myBodyMetrics(filter: {}) {\n      ...StatisticContent_BodyMetricData\n    }\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment EquipmentForm_equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment EquipmentForm_equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateEquipment($input: CreateEquipmentInput!) {\n    createEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n"): (typeof documents)["\n  mutation CreateEquipment($input: CreateEquipmentInput!) {\n    createEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n    updateEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n    updateEquipment(input: $input) {\n      ...EquipmentForm_equipment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetEquipmentOptions {\n    equipments {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query GetEquipmentOptions {\n    equipments {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteEquipment($id: String!) {\n    deleteEquipment(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteEquipment($id: String!) {\n    deleteEquipment(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment EquipmentTable_Equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment EquipmentTable_Equipment on Equipment {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Equipments {\n    equipments {\n      ...EquipmentTable_Equipment\n    }\n  }\n"): (typeof documents)["\n  query Equipments {\n    equipments {\n      ...EquipmentTable_Equipment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExerciseTypeForm_exerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment ExerciseTypeForm_exerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n    createExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n"): (typeof documents)["\n  mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n    createExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n    updateExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n    updateExerciseType(input: $input) {\n      ...ExerciseTypeForm_exerciseType\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetExerciseTypeOptions {\n    exerciseTypes {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query GetExerciseTypeOptions {\n    exerciseTypes {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteExerciseType($id: String!) {\n    deleteExerciseType(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteExerciseType($id: String!) {\n    deleteExerciseType(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExerciseTypeTable_ExerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment ExerciseTypeTable_ExerciseType on ExerciseType {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ExerciseTypes {\n    exerciseTypes {\n      ...ExerciseTypeTable_ExerciseType\n    }\n  }\n"): (typeof documents)["\n  query ExerciseTypes {\n    exerciseTypes {\n      ...ExerciseTypeTable_ExerciseType\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExerciseDetail_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment ExerciseDetail_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Exercise($slug: String!) {\n    exercise(slug: $slug) {\n      ...ExerciseDetail_Exercise\n    }\n  }\n"): (typeof documents)["\n  query Exercise($slug: String!) {\n    exercise(slug: $slug) {\n      ...ExerciseDetail_Exercise\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExerciseForm_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n    }\n    equipment {\n      id\n    }\n    muscleGroups {\n      id\n    }\n  }\n"): (typeof documents)["\n  fragment ExerciseForm_Exercise on Exercise {\n    id\n    slug\n    name\n    description\n    imagePath\n    videoUrl\n    type {\n      id\n    }\n    equipment {\n      id\n    }\n    muscleGroups {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateExercise($input: CreateExerciseInput!) {\n    createExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n"): (typeof documents)["\n  mutation CreateExercise($input: CreateExerciseInput!) {\n    createExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateExercise($input: UpdateExerciseInput!) {\n    updateExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateExercise($input: UpdateExerciseInput!) {\n    updateExercise(input: $input) {\n      ...ExerciseForm_Exercise\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetExerciseOptions {\n    exerciseOptions {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query GetExerciseOptions {\n    exerciseOptions {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ExerciseListItem_Exercise on Exercise {\n    id\n    slug\n    name\n    imagePath\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  fragment ExerciseListItem_Exercise on Exercise {\n    id\n    slug\n    name\n    imagePath\n    type {\n      id\n      name\n    }\n    equipment {\n      id\n      name\n    }\n    muscleGroups {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Exercises($page: Int, $limit: Int) {\n    exercises(page: $page, limit: $limit) {\n      items {\n        ...ExerciseListItem_Exercise\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query Exercises($page: Int, $limit: Int) {\n    exercises(page: $page, limit: $limit) {\n      items {\n        ...ExerciseListItem_Exercise\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteExercise($id: String!) {\n    deleteExercise(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteExercise($id: String!) {\n    deleteExercise(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MuscleGroupForm_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment MuscleGroupForm_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n    createMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n"): (typeof documents)["\n  mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n    createMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n    updateMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n    updateMuscleGroup(input: $input) {\n      ...MuscleGroupForm_MuscleGroup\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetMuscleGroupOptions {\n    muscleGroups {\n      id\n      name\n    }\n  }\n"): (typeof documents)["\n  query GetMuscleGroupOptions {\n    muscleGroups {\n      id\n      name\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteMuscleGroup($id: String!) {\n    deleteMuscleGroup(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteMuscleGroup($id: String!) {\n    deleteMuscleGroup(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment MuscleGroupTable_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment MuscleGroupTable_MuscleGroup on MuscleGroup {\n    id\n    name\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MuscleGroups {\n    muscleGroups {\n      ...MuscleGroupTable_MuscleGroup\n    }\n  }\n"): (typeof documents)["\n  query MuscleGroups {\n    muscleGroups {\n      ...MuscleGroupTable_MuscleGroup\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment NotificationListItem_Notification on Notification {\n    id\n    type\n    title\n    message\n    readAt\n    createdAt\n  }\n"): (typeof documents)["\n  fragment NotificationListItem_Notification on Notification {\n    id\n    type\n    title\n    message\n    readAt\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyNotifications($page: Int, $limit: Int) {\n    myNotifications(page: $page, limit: $limit) {\n      items {\n        ...NotificationListItem_Notification\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyNotifications($page: Int, $limit: Int) {\n    myNotifications(page: $page, limit: $limit) {\n      items {\n        ...NotificationListItem_Notification\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MarkAllNotificationsAsRead {\n    markAllNotificationsAsRead\n  }\n"): (typeof documents)["\n  mutation MarkAllNotificationsAsRead {\n    markAllNotificationsAsRead\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MarkNotificationAsRead($id: String!) {\n    markNotificationAsRead(id: $id) {\n      id\n      readAt\n    }\n  }\n"): (typeof documents)["\n  mutation MarkNotificationAsRead($id: String!) {\n    markNotificationAsRead(id: $id) {\n      id\n      readAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyUnreadNotificationsCount {\n    myUnreadNotificationsCount\n  }\n"): (typeof documents)["\n  query MyUnreadNotificationsCount {\n    myUnreadNotificationsCount\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation MarkNotificationsAsRead($ids: [String!]!) {\n    markNotificationsAsRead(ids: $ids) {\n      id\n      readAt\n    }\n  }\n"): (typeof documents)["\n  mutation MarkNotificationsAsRead($ids: [String!]!) {\n    markNotificationsAsRead(ids: $ids) {\n      id\n      readAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment Onboard_Profile on Profile {\n    id\n    username\n    avatarPath\n    heightCm\n    birthday\n    createdAt\n  }\n"): (typeof documents)["\n  fragment Onboard_Profile on Profile {\n    id\n    username\n    avatarPath\n    heightCm\n    birthday\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CheckUsername($username: String!) {\n    checkUsername(username: $username)\n  }\n"): (typeof documents)["\n  query CheckUsername($username: String!) {\n    checkUsername(username: $username)\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment Onboard_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n"): (typeof documents)["\n  fragment Onboard_Character on Character {\n    id\n    cat {\n      id\n      name\n      imgPath\n    }\n    accessory {\n      id\n      name\n      imgPath\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Onboard($input: OnboardInput!) {\n    onboard(input: $input) {\n      profile {\n        ...Onboard_Profile\n      }\n      character {\n        ...Onboard_Character\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation Onboard($input: OnboardInput!) {\n    onboard(input: $input) {\n      profile {\n        ...Onboard_Profile\n      }\n      character {\n        ...Onboard_Character\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment PaymentDetail_Payment on Payment {\n    status\n    createdAt\n    paidAt\n    updatedAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n"): (typeof documents)["\n  fragment PaymentDetail_Payment on Payment {\n    status\n    createdAt\n    paidAt\n    updatedAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PaymentDetail($id: ID!) {\n    myPayment(id: $id) {\n      ...PaymentDetail_Payment\n    }\n  }\n"): (typeof documents)["\n  query PaymentDetail($id: ID!) {\n    myPayment(id: $id) {\n      ...PaymentDetail_Payment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment PaymentListItem_Payment on Payment {\n    id\n    status\n    createdAt\n    paidAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n"): (typeof documents)["\n  fragment PaymentListItem_Payment on Payment {\n    id\n    status\n    createdAt\n    paidAt\n    coinPack {\n      id\n      name\n      coins\n      price\n      currency\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyPayments($page: Int!, $limit: Int!) {\n    myPayments(page: $page, limit: $limit) {\n      items {\n        ...PaymentListItem_Payment\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query MyPayments($page: Int!, $limit: Int!) {\n    myPayments(page: $page, limit: $limit) {\n      items {\n        ...PaymentListItem_Payment\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query PaymentResult($id: ID!) {\n    myPayment(id: $id) {\n      id\n      status\n      paidAt\n      coinPack {\n        id\n        name\n        coins\n      }\n    }\n  }\n"): (typeof documents)["\n  query PaymentResult($id: ID!) {\n    myPayment(id: $id) {\n      id\n      status\n      paidAt\n      coinPack {\n        id\n        name\n        coins\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment QuestSlotForm_QuestSlot on QuestSlot {\n    id\n    type\n  }\n"): (typeof documents)["\n  fragment QuestSlotForm_QuestSlot on QuestSlot {\n    id\n    type\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateQuestSlot($input: CreateQuestSlotInput!) {\n    createQuestSlot(input: $input) {\n      ...QuestSlotForm_QuestSlot\n    }\n  }\n"): (typeof documents)["\n  mutation CreateQuestSlot($input: CreateQuestSlotInput!) {\n    createQuestSlot(input: $input) {\n      ...QuestSlotForm_QuestSlot\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteQuestSlot($id: String!) {\n    deleteQuestSlot(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteQuestSlot($id: String!) {\n    deleteQuestSlot(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment QuestSlotTable_QuestSlot on QuestSlot {\n    id\n    type\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment QuestSlotTable_QuestSlot on QuestSlot {\n    id\n    type\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query QuestSlots {\n    questSlots {\n      ...QuestSlotTable_QuestSlot\n    }\n  }\n"): (typeof documents)["\n  query QuestSlots {\n    questSlots {\n      ...QuestSlotTable_QuestSlot\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment QuestDetail_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment QuestDetail_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query QuestDetail($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestDetail_Quest\n    }\n  }\n"): (typeof documents)["\n  query QuestDetail($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestDetail_Quest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment QuestForm_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    exerciseId\n    createdAt\n  }\n"): (typeof documents)["\n  fragment QuestForm_Quest on Quest {\n    id\n    title\n    slug\n    description\n    type\n    goal\n    targetValue\n    xpReward\n    workoutPlanId\n    exerciseId\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateQuest($input: CreateQuestInput!) {\n    createQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n"): (typeof documents)["\n  mutation CreateQuest($input: CreateQuestInput!) {\n    createQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateQuest($input: UpdateQuestInput!) {\n    updateQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateQuest($input: UpdateQuestInput!) {\n    updateQuest(input: $input) {\n      ...QuestForm_Quest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Quest($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestForm_Quest\n    }\n  }\n"): (typeof documents)["\n  query Quest($slug: String!) {\n    quest(slug: $slug) {\n      ...QuestForm_Quest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment QuestListItem_Quest on Quest {\n    id\n    slug\n    title\n    type\n    goal\n    targetValue\n    xpReward\n  }\n"): (typeof documents)["\n  fragment QuestListItem_Quest on Quest {\n    id\n    slug\n    title\n    type\n    goal\n    targetValue\n    xpReward\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Quests($page: Int, $limit: Int) {\n    quests(page: $page, limit: $limit) {\n      items {\n        ...QuestListItem_Quest\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query Quests($page: Int, $limit: Int) {\n    quests(page: $page, limit: $limit) {\n      items {\n        ...QuestListItem_Quest\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteQuest($id: String!) {\n    deleteQuest(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteQuest($id: String!) {\n    deleteQuest(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UserQuestListItem_UserQuest on UserQuest {\n    id\n    expiresAt\n    completedAt\n    xpAwarded\n    progress\n    quest {\n      ...QuestListItem_Quest\n    }\n  }\n"): (typeof documents)["\n  fragment UserQuestListItem_UserQuest on UserQuest {\n    id\n    expiresAt\n    completedAt\n    xpAwarded\n    progress\n    quest {\n      ...QuestListItem_Quest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyQuests {\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n"): (typeof documents)["\n  query MyQuests {\n    myQuests {\n      ...UserQuestListItem_UserQuest\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n    createBodyMetric(input: $input) {\n      id\n      weightKg\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n    createBodyMetric(input: $input) {\n      id\n      weightKg\n      createdAt\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment StatisticContent_BodyMetricData on BodyMetricData {\n    id\n    weightKg\n    bmi\n    bodyFatPercent\n    createdAt\n  }\n"): (typeof documents)["\n  fragment StatisticContent_BodyMetricData on BodyMetricData {\n    id\n    weightKg\n    bmi\n    bodyFatPercent\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetMyBodyMetrics($filter: BodyMetricFilter) {\n    myBodyMetrics(filter: $filter) {\n      ...StatisticContent_BodyMetricData\n    }\n  }\n"): (typeof documents)["\n  query GetMyBodyMetrics($filter: BodyMetricFilter) {\n    myBodyMetrics(filter: $filter) {\n      ...StatisticContent_BodyMetricData\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReplyMySupportTicket($input: ReplySupportTicketInput!) {\n    replyMySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation ReplyMySupportTicket($input: ReplySupportTicketInput!) {\n    replyMySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ReplySupportTicket($input: ReplySupportTicketInput!) {\n    replySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation ReplySupportTicket($input: ReplySupportTicketInput!) {\n    replySupportTicket(input: $input) {\n      id\n      status\n      updatedAt\n      messages {\n        ...SupportTicketMessage_SupportTicketMessage\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SupportTicketMessage_SupportTicketMessage on SupportTicketMessage {\n    id\n    role\n    message\n    createdAt\n  }\n"): (typeof documents)["\n  fragment SupportTicketMessage_SupportTicketMessage on SupportTicketMessage {\n    id\n    role\n    message\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CloseMySupportTicket($id: ID!) {\n    closeMySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"): (typeof documents)["\n  mutation CloseMySupportTicket($id: ID!) {\n    closeMySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SupportTicketDetail_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n    messages {\n      ...SupportTicketMessage_SupportTicketMessage\n    }\n  }\n"): (typeof documents)["\n  fragment SupportTicketDetail_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n    messages {\n      ...SupportTicketMessage_SupportTicketMessage\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MySupportTicketDetail($id: ID!) {\n    mySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"): (typeof documents)["\n  query MySupportTicketDetail($id: ID!) {\n    mySupportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SupportTicketDetail($id: ID!) {\n    supportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"): (typeof documents)["\n  query SupportTicketDetail($id: ID!) {\n    supportTicket(id: $id) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation ChangeSupportTicketStatus($input: ChangeSupportTicketStatusInput!) {\n    changeSupportTicketStatus(input: $input) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"): (typeof documents)["\n  mutation ChangeSupportTicketStatus($input: ChangeSupportTicketStatusInput!) {\n    changeSupportTicketStatus(input: $input) {\n      ...SupportTicketDetail_SupportTicket\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SupportTicketForm_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment SupportTicketForm_SupportTicket on SupportTicket {\n    id\n    subject\n    description\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {\n    createSupportTicket(input: $input) {\n      ...SupportTicketForm_SupportTicket\n    }\n  }\n"): (typeof documents)["\n  mutation CreateSupportTicket($input: CreateSupportTicketInput!) {\n    createSupportTicket(input: $input) {\n      ...SupportTicketForm_SupportTicket\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SupportTicketListItem_SupportTicket on SupportTicket {\n    id\n    subject\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n"): (typeof documents)["\n  fragment SupportTicketListItem_SupportTicket on SupportTicket {\n    id\n    subject\n    topic\n    status\n    createdAt\n    updatedAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MySupportTickets($page: Int, $limit: Int) {\n    mySupportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query MySupportTickets($page: Int, $limit: Int) {\n    mySupportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query SupportTickets($page: Int, $limit: Int) {\n    supportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query SupportTickets($page: Int, $limit: Int) {\n    supportTickets(page: $page, limit: $limit) {\n      items {\n        ...SupportTicketListItem_SupportTicket\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UpdateAvatar_Profile on Profile {\n    id\n    avatarPath\n  }\n"): (typeof documents)["\n  fragment UpdateAvatar_Profile on Profile {\n    id\n    avatarPath\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateAvatar($avatarPath: String!) {\n    updateAvatar(avatarPath: $avatarPath) {\n      ...UpdateAvatar_Profile\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateAvatar($avatarPath: String!) {\n    updateAvatar(avatarPath: $avatarPath) {\n      ...UpdateAvatar_Profile\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UpdateProfileForm_Profile on Profile {\n    id\n    sex\n    heightCm\n    birthday\n  }\n"): (typeof documents)["\n  fragment UpdateProfileForm_Profile on Profile {\n    id\n    sex\n    heightCm\n    birthday\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateProfile($input: UpdateProfileInput!) {\n    updateProfile(input: $input) {\n      ...UpdateProfileForm_Profile\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateProfile($input: UpdateProfileInput!) {\n    updateProfile(input: $input) {\n      ...UpdateProfileForm_Profile\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ProfileContent_ProfileData on Profile {\n    id\n    username\n    avatarPath\n    sex\n    heightCm\n    birthday\n    createdAt\n  }\n"): (typeof documents)["\n  fragment ProfileContent_ProfileData on Profile {\n    id\n    username\n    avatarPath\n    sex\n    heightCm\n    birthday\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetMyProfile {\n    me {\n      ...ProfileContent_ProfileData\n    }\n  }\n"): (typeof documents)["\n  query GetMyProfile {\n    me {\n      ...ProfileContent_ProfileData\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyAvailableWheelTickets {\n    myAvailableWheelTickets\n  }\n"): (typeof documents)["\n  query MyAvailableWheelTickets {\n    myAvailableWheelTickets\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WheelSegmentForm_wheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n  }\n"): (typeof documents)["\n  fragment WheelSegmentForm_wheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateWheelSegment($input: CreateWheelSegmentInput!) {\n    createWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n"): (typeof documents)["\n  mutation CreateWheelSegment($input: CreateWheelSegmentInput!) {\n    createWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateWheelSegment($input: UpdateWheelSegmentInput!) {\n    updateWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateWheelSegment($input: UpdateWheelSegmentInput!) {\n    updateWheelSegment(input: $input) {\n      ...WheelSegmentForm_wheelSegment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteWheelSegment($id: String!) {\n    deleteWheelSegment(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteWheelSegment($id: String!) {\n    deleteWheelSegment(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WheelSegmentTable_WheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n    createdAt\n  }\n"): (typeof documents)["\n  fragment WheelSegmentTable_WheelSegment on WheelSegment {\n    id\n    amount\n    weight\n    orderIndex\n    createdAt\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WheelSegments {\n    wheelSegments {\n      ...WheelSegmentTable_WheelSegment\n    }\n  }\n"): (typeof documents)["\n  query WheelSegments {\n    wheelSegments {\n      ...WheelSegmentTable_WheelSegment\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation SpinWheel {\n    spinWheel {\n      remainingTickets\n      spin {\n        id\n        segment {\n          id\n          amount\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation SpinWheel {\n    spinWheel {\n      remainingTickets\n      spin {\n        id\n        segment {\n          id\n          amount\n        }\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WorkoutPlanDetail_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    description\n    imagePath\n    xpReward\n    createdAt\n    updatedAt\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        slug\n        name\n        imagePath\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment WorkoutPlanDetail_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    description\n    imagePath\n    xpReward\n    createdAt\n    updatedAt\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        slug\n        name\n        imagePath\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutPlanDetail($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanDetail_WorkoutPlan\n    }\n  }\n"): (typeof documents)["\n  query WorkoutPlanDetail($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanDetail_WorkoutPlan\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {\n    id\n    title\n    slug\n    description\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      orderIndex\n    }\n  }\n"): (typeof documents)["\n  fragment WorkoutPlanForm_WorkoutPlan on WorkoutPlan {\n    id\n    title\n    slug\n    description\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      orderIndex\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {\n    createWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"): (typeof documents)["\n  mutation CreateWorkoutPlan($input: CreateWorkoutPlanInput!) {\n    createWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateWorkoutPlan($input: UpdateWorkoutPlanInput!) {\n    updateWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"): (typeof documents)["\n  mutation UpdateWorkoutPlan($input: UpdateWorkoutPlanInput!) {\n    updateWorkoutPlan(input: $input) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"): (typeof documents)["\n  query WorkoutPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutPlanForm_WorkoutPlan\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetWorkoutPlanOptions {\n    workoutPlanOptions {\n      id\n      title\n    }\n  }\n"): (typeof documents)["\n  query GetWorkoutPlanOptions {\n    workoutPlanOptions {\n      id\n      title\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment WorkoutPlanListItem_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    imagePath\n    xpReward\n    exercises {\n      id\n      exercise {\n        id\n        name\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutPlans($page: Int, $limit: Int) {\n    workoutPlans(page: $page, limit: $limit) {\n      items {\n        ...WorkoutPlanListItem_WorkoutPlan\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query WorkoutPlans($page: Int, $limit: Int) {\n    workoutPlans(page: $page, limit: $limit) {\n      items {\n        ...WorkoutPlanListItem_WorkoutPlan\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteWorkoutPlan($id: String!) {\n    deleteWorkoutPlan(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation DeleteWorkoutPlan($id: String!) {\n    deleteWorkoutPlan(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutSessionHistoryDetail($id: String!) {\n    workoutSession(id: $id) {\n      id\n      startedAt\n      endedAt\n      status\n      xpAwarded\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        id\n        exerciseId\n        setNumber\n        reps\n        weight\n        durationSeconds\n      }\n    }\n  }\n"): (typeof documents)["\n  query WorkoutSessionHistoryDetail($id: String!) {\n    workoutSession(id: $id) {\n      id\n      startedAt\n      endedAt\n      status\n      xpAwarded\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        id\n        exerciseId\n        setNumber\n        reps\n        weight\n        durationSeconds\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WorkoutSessionHistoryItem_WorkoutSession on WorkoutSession {\n    id\n    startedAt\n    endedAt\n    status\n    xpAwarded\n    workoutPlan {\n      id\n      title\n    }\n  }\n"): (typeof documents)["\n  fragment WorkoutSessionHistoryItem_WorkoutSession on WorkoutSession {\n    id\n    startedAt\n    endedAt\n    status\n    xpAwarded\n    workoutPlan {\n      id\n      title\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutSessionsHistory($page: Int, $limit: Int) {\n    workoutSessions(page: $page, limit: $limit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"): (typeof documents)["\n  query WorkoutSessionsHistory($page: Int, $limit: Int) {\n    workoutSessions(page: $page, limit: $limit) {\n      items {\n        ...WorkoutSessionHistoryItem_WorkoutSession\n      }\n      pagination {\n        ...Pagination\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment WorkoutSessionStart_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        name\n        slug\n        imagePath\n      }\n    }\n  }\n"): (typeof documents)["\n  fragment WorkoutSessionStart_WorkoutPlan on WorkoutPlan {\n    id\n    slug\n    title\n    exercises {\n      id\n      orderIndex\n      targetSets\n      targetReps\n      targetDurationSeconds\n      restSeconds\n      exercise {\n        id\n        name\n        slug\n        imagePath\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutSessionStartPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutSessionStart_WorkoutPlan\n    }\n  }\n"): (typeof documents)["\n  query WorkoutSessionStartPlan($slug: String!) {\n    workoutPlan(slug: $slug) {\n      ...WorkoutSessionStart_WorkoutPlan\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation StartWorkoutSession($input: StartWorkoutSessionInput!) {\n    startWorkoutSession(input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation StartWorkoutSession($input: StartWorkoutSessionInput!) {\n    startWorkoutSession(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutSessionPage_Session {\n    activeWorkoutSession {\n      id\n      startedAt\n      xpProgress\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        exerciseId\n        setNumber\n      }\n    }\n  }\n"): (typeof documents)["\n  query WorkoutSessionPage_Session {\n    activeWorkoutSession {\n      id\n      startedAt\n      xpProgress\n      workoutPlan {\n        id\n        title\n        xpReward\n        exercises {\n          id\n          orderIndex\n          targetSets\n          targetReps\n          targetDurationSeconds\n          restSeconds\n          exercise {\n            id\n            name\n            slug\n            imagePath\n          }\n        }\n      }\n      logs {\n        exerciseId\n        setNumber\n      }\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query WorkoutSessionExerciseLastMetrics($input: ExerciseLastMetricsInput!) {\n    myExerciseLastMetrics(input: $input) {\n      weight\n      reps\n      durationSeconds\n    }\n  }\n"): (typeof documents)["\n  query WorkoutSessionExerciseLastMetrics($input: ExerciseLastMetricsInput!) {\n    myExerciseLastMetrics(input: $input) {\n      weight\n      reps\n      durationSeconds\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {\n    completeWorkoutSet(input: $input) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation CompleteWorkoutSet($input: LogWorkoutSetInput!) {\n    completeWorkoutSet(input: $input) {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation EndWorkoutSession($input: EndWorkoutSessionInput!) {\n    endWorkoutSession(input: $input) {\n      id\n      status\n    }\n  }\n"): (typeof documents)["\n  mutation EndWorkoutSession($input: EndWorkoutSessionInput!) {\n    endWorkoutSession(input: $input) {\n      id\n      status\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query ActiveWorkoutSessionGuard {\n    activeWorkoutSession {\n      id\n    }\n  }\n"): (typeof documents)["\n  query ActiveWorkoutSessionGuard {\n    activeWorkoutSession {\n      id\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query GetMe {\n    me {\n      id\n      username\n    }\n  }\n"): (typeof documents)["\n  query GetMe {\n    me {\n      id\n      username\n    }\n  }\n"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment Pagination on Pagination {\n    page\n    limit\n    totalCount\n    totalPages\n  }\n"): (typeof documents)["\n  fragment Pagination on Pagination {\n    page\n    limit\n    totalCount\n    totalPages\n  }\n"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;