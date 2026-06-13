-- Seed default ASTU 2019 Plan Template (Goals & Objectives)

-- Seed Goals
INSERT INTO public.goals (id, code, name, position) VALUES
('d2c67679-b1d5-45cb-a031-64d88e6e58aa', '1', 'ተማሪዎች ውጤታማ እና ስነ-ምግባር የታነጹ እንዲሆኑ ማድረግ (Strategic Goal 1: Making students successful and ethically well-rounded)', 0),
('a10c73ea-93b7-4e78-bc4a-95be24b238bb', '2', 'ጥራትና አግባብነት ያለው ትምህርት መስጠት (Strategic Goal 2: Delivering Quality and Relevant Education)', 1)
ON CONFLICT (id) DO UPDATE SET
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  position = EXCLUDED.position;

-- Seed Objectives
-- For Goal 1
INSERT INTO public.objectives (id, goal_id, code, name, kpi, unit, baseline, position) VALUES
('b3017a41-fa60-449e-990a-e27402a46c11', 'd2c67679-b1d5-45cb-a031-64d88e6e58aa', '1.1', 'ተማሪዎችን ለስኬታማ የመማር ስልት ማዘጋጀት', 'የቅድመ ዝግጅት ሥራዎችና ተማሪዎችን የመቀበል ሥራዎች', 'ቁጥር', 0, 0),
('b3017a41-fa60-449e-990a-e27402a46c12', 'd2c67679-b1d5-45cb-a031-64d88e6e58aa', '1.2', 'ተማሪዎች በማህበራዊ ህይወትና በስነ ምግባር የታነጹ እንዲሆኑ ማድረግ', 'የስነ-ምግባር ደንብና ስነ-ስርዓት እሴቶች ማሳደግ', 'ቁጥር', 0, 1),
('b3017a41-fa60-449e-990a-e27402a46c13', 'd2c67679-b1d5-45cb-a031-64d88e6e58aa', '1.3', 'በኢንፎርሜሽን ቴክኖሎጂ የታገዘ የመማር ማስተማር', 'አዲሶቹን ተማሪዎች በኢንፎርሜሽን ቴክኖሎጂ ተጠቃሚ ለማድረግ', 'ቁጥር', 0, 2)
ON CONFLICT (id) DO UPDATE SET
  goal_id = EXCLUDED.goal_id,
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  kpi = EXCLUDED.kpi,
  unit = EXCLUDED.unit,
  baseline = EXCLUDED.baseline,
  position = EXCLUDED.position;

-- For Goal 2
INSERT INTO public.objectives (id, goal_id, code, name, kpi, unit, baseline, position) VALUES
('b3017a41-fa60-449e-990a-e27402a46c21', 'a10c73ea-93b7-4e78-bc4a-95be24b238bb', '2.1', 'ጥራቱን የጠበቀ የመማር ማስተማር ስራ መስራት', 'የተማሪዎች ውጤት ትንተና እና የላብራቶሪ አገልግሎት ማሻሻል', 'ቁጥር', 0, 0),
('b3017a41-fa60-449e-990a-e27402a46c22', 'a10c73ea-93b7-4e78-bc4a-95be24b238bb', '2.2', 'ሰልጣኝ ማህበረሰብ የዕውቀት ደረጃና ክህሎት እሴቶችን ማሳደግ', 'ተማሪዎችን በትምህርታቸው ውጤታማ ማድረግ እና እንቅስቃሴዎችን መከታተል', 'ቁጥር', 0, 1),
('b3017a41-fa60-449e-990a-e27402a46c23', 'a10c73ea-93b7-4e78-bc4a-95be24b238bb', '2.3', 'ተማሪዎች በተለያዩ የበጎ ፍቃደኝነት ስራዎች ማሳተፍ', 'ተማሪዎችን በተለያዩ የበጎ አድራጎት ማህበራት ማደራጀትና ማሳተፍ', 'ቁጥር', 0, 2),
('b3017a41-fa60-449e-990a-e27402a46c24', 'a10c73ea-93b7-4e78-bc4a-95be24b238bb', '2.4', 'ተማሪዎች የክህሎት ማበልፀጊያ ስልጠናዎች ማጠናከር', 'ተማሪዎች የክህሎት ስልጠና ማግኘት', 'ቁጥር', 0, 3)
ON CONFLICT (id) DO UPDATE SET
  goal_id = EXCLUDED.goal_id,
  code = EXCLUDED.code,
  name = EXCLUDED.name,
  kpi = EXCLUDED.kpi,
  unit = EXCLUDED.unit,
  baseline = EXCLUDED.baseline,
  position = EXCLUDED.position;
