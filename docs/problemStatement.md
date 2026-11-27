# AI-Powered Restaurant Recommendation System

Project context for a Zomato-inspired restaurant recommendation service. The system combines a real restaurant dataset with a large language model so recommendations are filtered on structured preferences and explained in natural language.

## Purpose

Build an application that suggests restaurants from real-world data using the user’s location, budget, cuisine, rating, and any extra preferences. Structured filtering narrows the candidate set. An LLM then ranks those candidates and explains why each one fits.

## Objective

The application must:

1. Accept user preferences such as location, budget, cuisine, and ratings.
2. Use a real-world restaurant dataset.
3. Use an LLM to produce personalized, human-like recommendations.
4. Show clear, useful results to the user.

## Data source

Load and preprocess the Zomato restaurant dataset from Hugging Face:

[ManikaSaini/zomato-restaurant-recommendation](https://huggingface.co/datasets/ManikaSaini/zomato-restaurant-recommendation)

Extract the fields needed for filtering and display, including:

- Restaurant name
- Location
- Cuisine
- Cost
- Rating
- Any other fields required to support extra preferences (for example, service style or dining context)

## User input

Collect:

| Preference | Example |
| --- | --- |
| Location | Bangalore |
| Budget | low, medium, or high |
| Cuisine | Italian, Chinese |
| Minimum rating | A numeric floor the user sets |
| Additional preferences | Family-friendly, quick service, or similar free-text constraints |

## System workflow

```text
Dataset (Hugging Face)
        |
        v
Data ingestion and preprocessing
        |
        v
User preferences
        |
        v
Integration layer
  - filter restaurants on structured preferences
  - build an LLM prompt from the filtered results
        |
        v
Recommendation engine (LLM)
  - rank restaurants
  - explain why each one fits
  - optionally summarize the choices
        |
        v
Output display
```

### 1. Data ingestion

- Load the Hugging Face dataset.
- Clean and normalize fields so location, cuisine, cost, and rating can be filtered reliably.
- Keep only the attributes required for matching, ranking, and display.

### 2. User input

- Collect location, budget, cuisine, minimum rating, and optional extra preferences.
- Treat budget as a band (low, medium, high) that maps onto the dataset’s cost field.
- Treat additional preferences as constraints the LLM can use when ranking and explaining.

### 3. Integration layer

- Filter the preprocessed restaurants against the structured inputs (location, budget, cuisine, minimum rating).
- Prepare a compact, structured candidate list.
- Pass that list into a prompt that asks the LLM to reason over the candidates and rank them.
- The prompt should make the model compare options against the user’s stated preferences, including free-text extras, and justify the ranking.

### 4. Recommendation engine

The LLM should:

- Rank the filtered restaurants.
- Explain why each recommendation matches the user.
- Optionally summarize the set of choices so the user can compare them quickly.

### 5. Output display

Present the top recommendations in a readable format. Each result includes:

- Restaurant name
- Cuisine
- Rating
- Estimated cost
- An AI-generated explanation of why it fits

## What “done” looks like

A user can enter preferences, the service returns restaurants drawn from the Zomato dataset that satisfy those preferences, and each suggestion includes a short explanation produced by the LLM. Results are specific (name, cuisine, rating, cost) and grounded in the filtered data rather than invented restaurants.
