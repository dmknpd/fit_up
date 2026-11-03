import { graphql } from '@/lib/graphql/__generated__';

export const CatForm_Cat = graphql(`
  fragment CatForm_Cat on Cat {
    id
    name
    imgPath
    price
    createdAt
    updatedAt
  }
`);

export const CreateCatMutation = graphql(`
  mutation CreateCat($input: CreateCatInput!) {
    createCat(input: $input) {
      ...CatForm_Cat
    }
  }
`);

export const UpdateCatMutation = graphql(`
  mutation UpdateCat($input: UpdateCatInput!) {
    updateCat(input: $input) {
      ...CatForm_Cat
    }
  }
`);
