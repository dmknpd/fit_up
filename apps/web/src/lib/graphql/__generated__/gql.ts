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
    "\n    mutation DeleteEquipment($id: String!) {\n      deleteEquipment(id: $id) {\n        id\n      }\n    }\n  ": typeof types.DeleteEquipmentDocument,
    "\n    fragment EquipmentForm_equipment on Equipment {\n      id\n      name\n    }\n  ": typeof types.EquipmentForm_EquipmentFragmentDoc,
    "\n    mutation CreateEquipment($input: CreateEquipmentInput!) {\n      createEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  ": typeof types.CreateEquipmentDocument,
    "\n    mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n      updateEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  ": typeof types.UpdateEquipmentDocument,
    "\n    query GetEquipmentOptions {\n      equipments {\n        id\n        name\n      }\n    }\n  ": typeof types.GetEquipmentOptionsDocument,
    "\n    fragment EquipmentTable_equipment on Equipment {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": typeof types.EquipmentTable_EquipmentFragmentDoc,
    "\n    mutation DeleteExerciseType($id: String!) {\n      deleteExerciseType(id: $id) {\n        id\n      }\n    }\n  ": typeof types.DeleteExerciseTypeDocument,
    "\n    fragment ExerciseTypeForm_exerciseType on ExerciseType {\n      id\n      name\n    }\n  ": typeof types.ExerciseTypeForm_ExerciseTypeFragmentDoc,
    "\n    mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n      createExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  ": typeof types.CreateExerciseTypeDocument,
    "\n    mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n      updateExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  ": typeof types.UpdateExerciseTypeDocument,
    "\n    query GetExerciseTypeOptions {\n      exerciseTypes {\n        id\n        name\n      }\n    }\n  ": typeof types.GetExerciseTypeOptionsDocument,
    "\n    fragment ExerciseTypeTable_exerciseType on ExerciseType {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": typeof types.ExerciseTypeTable_ExerciseTypeFragmentDoc,
    "\n    mutation DeleteExercise($id: String!) {\n      deleteExercise(id: $id) {\n        id\n      }\n    }\n  ": typeof types.DeleteExerciseDocument,
    "\n    fragment ExerciseDetail_exercise on Exercise {\n      id\n      slug\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  ": typeof types.ExerciseDetail_ExerciseFragmentDoc,
    "\n    fragment ExerciseForm_exercise on Exercise {\n      id\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n      }\n      equipment {\n        id\n      }\n      muscleGroups {\n        id\n      }\n    }\n  ": typeof types.ExerciseForm_ExerciseFragmentDoc,
    "\n    mutation CreateExercise($input: CreateExerciseInput!) {\n      createExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  ": typeof types.CreateExerciseDocument,
    "\n    mutation UpdateExercise($input: UpdateExerciseInput!) {\n      updateExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  ": typeof types.UpdateExerciseDocument,
    "\n    fragment ExerciseListItem_exercise on Exercise {\n      id\n      slug\n      name\n      iconPath\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n    }\n  ": typeof types.ExerciseListItem_ExerciseFragmentDoc,
    "\n    mutation DeleteMuscleGroup($id: String!) {\n      deleteMuscleGroup(id: $id) {\n        id\n      }\n    }\n  ": typeof types.DeleteMuscleGroupDocument,
    "\n    fragment MuscleGroupForm_muscleGroup on MuscleGroup {\n      id\n      name\n    }\n  ": typeof types.MuscleGroupForm_MuscleGroupFragmentDoc,
    "\n    mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n      createMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  ": typeof types.CreateMuscleGroupDocument,
    "\n    mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n      updateMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  ": typeof types.UpdateMuscleGroupDocument,
    "\n    query GetMuscleGroupOptions {\n      muscleGroups {\n        id\n        name\n      }\n    }\n  ": typeof types.GetMuscleGroupOptionsDocument,
    "\n    fragment MuscleGroupTable_muscleGroup on MuscleGroup {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": typeof types.MuscleGroupTable_MuscleGroupFragmentDoc,
    "\n    query GetEquipments {\n      equipments {\n        ...EquipmentTable_equipment\n      }\n    }\n  ": typeof types.GetEquipmentsDocument,
    "\n    query GetExercise($slug: String!) {\n      exercise(slug: $slug) {\n        ...ExerciseDetail_exercise\n      }\n    }\n  ": typeof types.GetExerciseDocument,
    "\n    query GetExerciseTypes {\n      exerciseTypes {\n        ...ExerciseTypeTable_exerciseType\n      }\n    }\n  ": typeof types.GetExerciseTypesDocument,
    "\n    query GetExercises($page: Int, $limit: Int) {\n      exercises(page: $page, limit: $limit) {\n        items {\n          ...ExerciseListItem_exercise\n        }\n        pagination {\n          page\n          limit\n          totalCount\n          totalPages\n        }\n      }\n    }\n  ": typeof types.GetExercisesDocument,
    "\n    query GetMuscleGroups {\n      muscleGroups {\n        ...MuscleGroupTable_muscleGroup\n      }\n    }\n  ": typeof types.GetMuscleGroupsDocument,
    "\n    fragment Onboard_profile on Profile {\n      id\n      username\n      avatarUrl\n      heightCm\n      birthday\n      createdAt\n    }\n  ": typeof types.Onboard_ProfileFragmentDoc,
    "\n    query CheckUsername($username: String!) {\n      checkUsername(username: $username)\n    }\n  ": typeof types.CheckUsernameDocument,
    "\n    mutation Onboard($input: OnboardInput!) {\n      onboard(input: $input) {\n        ...Onboard_profile\n      }\n    }\n  ": typeof types.OnboardDocument,
    "\n    mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n      createBodyMetric(input: $input) {\n        id\n        weightKg\n        createdAt\n      }\n    }\n  ": typeof types.CreateBodyMetricDocument,
    "\n    fragment StatisticContent_bodyMetricData on BodyMetricData {\n      id\n      weightKg\n      bmi\n      bodyFatPercent\n      createdAt\n    }\n  ": typeof types.StatisticContent_BodyMetricDataFragmentDoc,
    "\n    query GetMyBodyMetrics($filter: BodyMetricFilter) {\n      myBodyMetrics(filter: $filter) {\n        ...StatisticContent_bodyMetricData\n      }\n    }\n  ": typeof types.GetMyBodyMetricsDocument,
    "\n    fragment Guard_me on Profile {\n      id\n      username\n    }\n  ": typeof types.Guard_MeFragmentDoc,
    "\n    query GetMe {\n      me {\n        ...Guard_me\n      }\n    }\n  ": typeof types.GetMeDocument,
};
const documents: Documents = {
    "\n    mutation DeleteEquipment($id: String!) {\n      deleteEquipment(id: $id) {\n        id\n      }\n    }\n  ": types.DeleteEquipmentDocument,
    "\n    fragment EquipmentForm_equipment on Equipment {\n      id\n      name\n    }\n  ": types.EquipmentForm_EquipmentFragmentDoc,
    "\n    mutation CreateEquipment($input: CreateEquipmentInput!) {\n      createEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  ": types.CreateEquipmentDocument,
    "\n    mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n      updateEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  ": types.UpdateEquipmentDocument,
    "\n    query GetEquipmentOptions {\n      equipments {\n        id\n        name\n      }\n    }\n  ": types.GetEquipmentOptionsDocument,
    "\n    fragment EquipmentTable_equipment on Equipment {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": types.EquipmentTable_EquipmentFragmentDoc,
    "\n    mutation DeleteExerciseType($id: String!) {\n      deleteExerciseType(id: $id) {\n        id\n      }\n    }\n  ": types.DeleteExerciseTypeDocument,
    "\n    fragment ExerciseTypeForm_exerciseType on ExerciseType {\n      id\n      name\n    }\n  ": types.ExerciseTypeForm_ExerciseTypeFragmentDoc,
    "\n    mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n      createExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  ": types.CreateExerciseTypeDocument,
    "\n    mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n      updateExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  ": types.UpdateExerciseTypeDocument,
    "\n    query GetExerciseTypeOptions {\n      exerciseTypes {\n        id\n        name\n      }\n    }\n  ": types.GetExerciseTypeOptionsDocument,
    "\n    fragment ExerciseTypeTable_exerciseType on ExerciseType {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": types.ExerciseTypeTable_ExerciseTypeFragmentDoc,
    "\n    mutation DeleteExercise($id: String!) {\n      deleteExercise(id: $id) {\n        id\n      }\n    }\n  ": types.DeleteExerciseDocument,
    "\n    fragment ExerciseDetail_exercise on Exercise {\n      id\n      slug\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  ": types.ExerciseDetail_ExerciseFragmentDoc,
    "\n    fragment ExerciseForm_exercise on Exercise {\n      id\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n      }\n      equipment {\n        id\n      }\n      muscleGroups {\n        id\n      }\n    }\n  ": types.ExerciseForm_ExerciseFragmentDoc,
    "\n    mutation CreateExercise($input: CreateExerciseInput!) {\n      createExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  ": types.CreateExerciseDocument,
    "\n    mutation UpdateExercise($input: UpdateExerciseInput!) {\n      updateExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  ": types.UpdateExerciseDocument,
    "\n    fragment ExerciseListItem_exercise on Exercise {\n      id\n      slug\n      name\n      iconPath\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n    }\n  ": types.ExerciseListItem_ExerciseFragmentDoc,
    "\n    mutation DeleteMuscleGroup($id: String!) {\n      deleteMuscleGroup(id: $id) {\n        id\n      }\n    }\n  ": types.DeleteMuscleGroupDocument,
    "\n    fragment MuscleGroupForm_muscleGroup on MuscleGroup {\n      id\n      name\n    }\n  ": types.MuscleGroupForm_MuscleGroupFragmentDoc,
    "\n    mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n      createMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  ": types.CreateMuscleGroupDocument,
    "\n    mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n      updateMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  ": types.UpdateMuscleGroupDocument,
    "\n    query GetMuscleGroupOptions {\n      muscleGroups {\n        id\n        name\n      }\n    }\n  ": types.GetMuscleGroupOptionsDocument,
    "\n    fragment MuscleGroupTable_muscleGroup on MuscleGroup {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  ": types.MuscleGroupTable_MuscleGroupFragmentDoc,
    "\n    query GetEquipments {\n      equipments {\n        ...EquipmentTable_equipment\n      }\n    }\n  ": types.GetEquipmentsDocument,
    "\n    query GetExercise($slug: String!) {\n      exercise(slug: $slug) {\n        ...ExerciseDetail_exercise\n      }\n    }\n  ": types.GetExerciseDocument,
    "\n    query GetExerciseTypes {\n      exerciseTypes {\n        ...ExerciseTypeTable_exerciseType\n      }\n    }\n  ": types.GetExerciseTypesDocument,
    "\n    query GetExercises($page: Int, $limit: Int) {\n      exercises(page: $page, limit: $limit) {\n        items {\n          ...ExerciseListItem_exercise\n        }\n        pagination {\n          page\n          limit\n          totalCount\n          totalPages\n        }\n      }\n    }\n  ": types.GetExercisesDocument,
    "\n    query GetMuscleGroups {\n      muscleGroups {\n        ...MuscleGroupTable_muscleGroup\n      }\n    }\n  ": types.GetMuscleGroupsDocument,
    "\n    fragment Onboard_profile on Profile {\n      id\n      username\n      avatarUrl\n      heightCm\n      birthday\n      createdAt\n    }\n  ": types.Onboard_ProfileFragmentDoc,
    "\n    query CheckUsername($username: String!) {\n      checkUsername(username: $username)\n    }\n  ": types.CheckUsernameDocument,
    "\n    mutation Onboard($input: OnboardInput!) {\n      onboard(input: $input) {\n        ...Onboard_profile\n      }\n    }\n  ": types.OnboardDocument,
    "\n    mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n      createBodyMetric(input: $input) {\n        id\n        weightKg\n        createdAt\n      }\n    }\n  ": types.CreateBodyMetricDocument,
    "\n    fragment StatisticContent_bodyMetricData on BodyMetricData {\n      id\n      weightKg\n      bmi\n      bodyFatPercent\n      createdAt\n    }\n  ": types.StatisticContent_BodyMetricDataFragmentDoc,
    "\n    query GetMyBodyMetrics($filter: BodyMetricFilter) {\n      myBodyMetrics(filter: $filter) {\n        ...StatisticContent_bodyMetricData\n      }\n    }\n  ": types.GetMyBodyMetricsDocument,
    "\n    fragment Guard_me on Profile {\n      id\n      username\n    }\n  ": types.Guard_MeFragmentDoc,
    "\n    query GetMe {\n      me {\n        ...Guard_me\n      }\n    }\n  ": types.GetMeDocument,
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
export function graphql(source: "\n    mutation DeleteEquipment($id: String!) {\n      deleteEquipment(id: $id) {\n        id\n      }\n    }\n  "): (typeof documents)["\n    mutation DeleteEquipment($id: String!) {\n      deleteEquipment(id: $id) {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment EquipmentForm_equipment on Equipment {\n      id\n      name\n    }\n  "): (typeof documents)["\n    fragment EquipmentForm_equipment on Equipment {\n      id\n      name\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CreateEquipment($input: CreateEquipmentInput!) {\n      createEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  "): (typeof documents)["\n    mutation CreateEquipment($input: CreateEquipmentInput!) {\n      createEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n      updateEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  "): (typeof documents)["\n    mutation UpdateEquipment($input: UpdateEquipmentInput!) {\n      updateEquipment(input: $input) {\n        ...EquipmentForm_equipment\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetEquipmentOptions {\n      equipments {\n        id\n        name\n      }\n    }\n  "): (typeof documents)["\n    query GetEquipmentOptions {\n      equipments {\n        id\n        name\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment EquipmentTable_equipment on Equipment {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "): (typeof documents)["\n    fragment EquipmentTable_equipment on Equipment {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation DeleteExerciseType($id: String!) {\n      deleteExerciseType(id: $id) {\n        id\n      }\n    }\n  "): (typeof documents)["\n    mutation DeleteExerciseType($id: String!) {\n      deleteExerciseType(id: $id) {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ExerciseTypeForm_exerciseType on ExerciseType {\n      id\n      name\n    }\n  "): (typeof documents)["\n    fragment ExerciseTypeForm_exerciseType on ExerciseType {\n      id\n      name\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n      createExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  "): (typeof documents)["\n    mutation CreateExerciseType($input: CreateExerciseTypeInput!) {\n      createExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n      updateExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  "): (typeof documents)["\n    mutation UpdateExerciseType($input: UpdateExerciseTypeInput!) {\n      updateExerciseType(input: $input) {\n        ...ExerciseTypeForm_exerciseType\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetExerciseTypeOptions {\n      exerciseTypes {\n        id\n        name\n      }\n    }\n  "): (typeof documents)["\n    query GetExerciseTypeOptions {\n      exerciseTypes {\n        id\n        name\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ExerciseTypeTable_exerciseType on ExerciseType {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "): (typeof documents)["\n    fragment ExerciseTypeTable_exerciseType on ExerciseType {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation DeleteExercise($id: String!) {\n      deleteExercise(id: $id) {\n        id\n      }\n    }\n  "): (typeof documents)["\n    mutation DeleteExercise($id: String!) {\n      deleteExercise(id: $id) {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ExerciseDetail_exercise on Exercise {\n      id\n      slug\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  "): (typeof documents)["\n    fragment ExerciseDetail_exercise on Exercise {\n      id\n      slug\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n      createdAt\n      updatedAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ExerciseForm_exercise on Exercise {\n      id\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n      }\n      equipment {\n        id\n      }\n      muscleGroups {\n        id\n      }\n    }\n  "): (typeof documents)["\n    fragment ExerciseForm_exercise on Exercise {\n      id\n      name\n      description\n      iconPath\n      videoUrl\n      type {\n        id\n      }\n      equipment {\n        id\n      }\n      muscleGroups {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CreateExercise($input: CreateExerciseInput!) {\n      createExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  "): (typeof documents)["\n    mutation CreateExercise($input: CreateExerciseInput!) {\n      createExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UpdateExercise($input: UpdateExerciseInput!) {\n      updateExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  "): (typeof documents)["\n    mutation UpdateExercise($input: UpdateExerciseInput!) {\n      updateExercise(input: $input) {\n        ...ExerciseForm_exercise\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment ExerciseListItem_exercise on Exercise {\n      id\n      slug\n      name\n      iconPath\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n    }\n  "): (typeof documents)["\n    fragment ExerciseListItem_exercise on Exercise {\n      id\n      slug\n      name\n      iconPath\n      type {\n        id\n        name\n      }\n      equipment {\n        id\n        name\n      }\n      muscleGroups {\n        id\n        name\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation DeleteMuscleGroup($id: String!) {\n      deleteMuscleGroup(id: $id) {\n        id\n      }\n    }\n  "): (typeof documents)["\n    mutation DeleteMuscleGroup($id: String!) {\n      deleteMuscleGroup(id: $id) {\n        id\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment MuscleGroupForm_muscleGroup on MuscleGroup {\n      id\n      name\n    }\n  "): (typeof documents)["\n    fragment MuscleGroupForm_muscleGroup on MuscleGroup {\n      id\n      name\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n      createMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  "): (typeof documents)["\n    mutation CreateMuscleGroup($input: CreateMuscleGroupInput!) {\n      createMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n      updateMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  "): (typeof documents)["\n    mutation UpdateMuscleGroup($input: UpdateMuscleGroupInput!) {\n      updateMuscleGroup(input: $input) {\n        ...MuscleGroupForm_muscleGroup\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetMuscleGroupOptions {\n      muscleGroups {\n        id\n        name\n      }\n    }\n  "): (typeof documents)["\n    query GetMuscleGroupOptions {\n      muscleGroups {\n        id\n        name\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment MuscleGroupTable_muscleGroup on MuscleGroup {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "): (typeof documents)["\n    fragment MuscleGroupTable_muscleGroup on MuscleGroup {\n      id\n      name\n      createdAt\n      updatedAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetEquipments {\n      equipments {\n        ...EquipmentTable_equipment\n      }\n    }\n  "): (typeof documents)["\n    query GetEquipments {\n      equipments {\n        ...EquipmentTable_equipment\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetExercise($slug: String!) {\n      exercise(slug: $slug) {\n        ...ExerciseDetail_exercise\n      }\n    }\n  "): (typeof documents)["\n    query GetExercise($slug: String!) {\n      exercise(slug: $slug) {\n        ...ExerciseDetail_exercise\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetExerciseTypes {\n      exerciseTypes {\n        ...ExerciseTypeTable_exerciseType\n      }\n    }\n  "): (typeof documents)["\n    query GetExerciseTypes {\n      exerciseTypes {\n        ...ExerciseTypeTable_exerciseType\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetExercises($page: Int, $limit: Int) {\n      exercises(page: $page, limit: $limit) {\n        items {\n          ...ExerciseListItem_exercise\n        }\n        pagination {\n          page\n          limit\n          totalCount\n          totalPages\n        }\n      }\n    }\n  "): (typeof documents)["\n    query GetExercises($page: Int, $limit: Int) {\n      exercises(page: $page, limit: $limit) {\n        items {\n          ...ExerciseListItem_exercise\n        }\n        pagination {\n          page\n          limit\n          totalCount\n          totalPages\n        }\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetMuscleGroups {\n      muscleGroups {\n        ...MuscleGroupTable_muscleGroup\n      }\n    }\n  "): (typeof documents)["\n    query GetMuscleGroups {\n      muscleGroups {\n        ...MuscleGroupTable_muscleGroup\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Onboard_profile on Profile {\n      id\n      username\n      avatarUrl\n      heightCm\n      birthday\n      createdAt\n    }\n  "): (typeof documents)["\n    fragment Onboard_profile on Profile {\n      id\n      username\n      avatarUrl\n      heightCm\n      birthday\n      createdAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query CheckUsername($username: String!) {\n      checkUsername(username: $username)\n    }\n  "): (typeof documents)["\n    query CheckUsername($username: String!) {\n      checkUsername(username: $username)\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation Onboard($input: OnboardInput!) {\n      onboard(input: $input) {\n        ...Onboard_profile\n      }\n    }\n  "): (typeof documents)["\n    mutation Onboard($input: OnboardInput!) {\n      onboard(input: $input) {\n        ...Onboard_profile\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n      createBodyMetric(input: $input) {\n        id\n        weightKg\n        createdAt\n      }\n    }\n  "): (typeof documents)["\n    mutation CreateBodyMetric($input: CreateBodyMetricInput!) {\n      createBodyMetric(input: $input) {\n        id\n        weightKg\n        createdAt\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment StatisticContent_bodyMetricData on BodyMetricData {\n      id\n      weightKg\n      bmi\n      bodyFatPercent\n      createdAt\n    }\n  "): (typeof documents)["\n    fragment StatisticContent_bodyMetricData on BodyMetricData {\n      id\n      weightKg\n      bmi\n      bodyFatPercent\n      createdAt\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetMyBodyMetrics($filter: BodyMetricFilter) {\n      myBodyMetrics(filter: $filter) {\n        ...StatisticContent_bodyMetricData\n      }\n    }\n  "): (typeof documents)["\n    query GetMyBodyMetrics($filter: BodyMetricFilter) {\n      myBodyMetrics(filter: $filter) {\n        ...StatisticContent_bodyMetricData\n      }\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Guard_me on Profile {\n      id\n      username\n    }\n  "): (typeof documents)["\n    fragment Guard_me on Profile {\n      id\n      username\n    }\n  "];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query GetMe {\n      me {\n        ...Guard_me\n      }\n    }\n  "): (typeof documents)["\n    query GetMe {\n      me {\n        ...Guard_me\n      }\n    }\n  "];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;