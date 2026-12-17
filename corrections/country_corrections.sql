-- Corrections for country names that the Trading Consequences geoparser placed on a
-- town, facility or other small feature in a different country (Italy -> Italy, Texas).
-- The original tables in schema public are never altered. Rerunnable.
--
-- Rule: for each reviewed country name below, every placement of that exact printed name
-- whose GeoNames feature type is a populated place, facility, mountain or water body AND
-- whose country differs from the country placement of the same name is moved to that
-- country placement. Capitals, regions, states and continents are left alone.
--
-- Names reviewed 2026-12-17 from the list of non-country placements with >= 150 mentions,
-- with sample sentences read for Italy, Brazil, Canada, Australia, Belgium, Chile, Jamaica.
-- Left out on purpose: Georgia / Ga (US state is plausible), Columbia (ambiguous),
-- America, Tunis, Santo Domingo, Guatemala, Luxemburg, Kuwait, Samoa, Gold Coast,
-- Finland, S. A. and its variants.
-- Removed after reading sentences: Italia (OCR misreading of "Italics" in dockyard
-- accounts) and Italien (French adjective "Italian"). Neither is a place, so moving
-- them to Italy would only replace one error with another.

\set ON_ERROR_STOP on
create schema if not exists fixes;

drop table if exists fixes.reviewed_country_names cascade;
create table fixes.reviewed_country_names (text text primary key);
insert into fixes.reviewed_country_names values
 ('Italy'),('Italie'),('North Italy'),('South Italy'),
 ('Belgium'),('Netherlands'),('Germany'),('Brazil'),('France'),('Canada'),('Australia'),
 ('Norway'),('Mexico'),('United Kingdom'),('Britain'),('South Britain'),('Chile'),('Cuba'),
 ('Switzerland'),('Sweden'),('India'),('Russia'),('Turkey'),('Peru'),('Spain'),('Denmark'),
 ('Jamaica'),('Greece'),('Egypt'),('Mauritius'),('New Zealand'),('Persia'),('Colombia'),
 ('Venezuela'),('Roumania'),('Ceylon'),('Burma'),('Bolivia'),('Argentina'),('Ecuador'),
 ('Gambia'),('Ireland'),('Syria'),('Algeria');

drop table if exists fixes.location_corrections cascade;
create table fixes.location_corrections as
with country as (
  select distinct on (text) text, location_id, in_country, gazref, feature_type, lat, lon, mentions
  from fixes.placement_counts
  where feature_type = 'country'
  order by text, mentions desc
)
select p.location_id          as wrong_location_id,
       p.text                 as printed_name,
       p.in_country           as wrong_in_country,
       p.feature_type         as wrong_feature_type,
       p.gazref               as wrong_gazref,
       p.lat                  as wrong_lat,
       p.lon                  as wrong_lon,
       p.mentions             as mentions_moved,
       c.location_id          as correct_location_id,
       c.in_country           as correct_in_country,
       c.feature_type         as correct_feature_type,
       c.gazref               as correct_gazref,
       'country name placed on a ' || p.feature_type || ' in ' || coalesce(p.in_country,'?')
         || '; moved to the country placement of the same printed name'  as rationale,
       'country_names_2026-12-17'::text as batch
from fixes.placement_counts p
join fixes.reviewed_country_names r using (text)
join country c using (text)
where p.feature_type in ('ppl','fac','mtn','water')
  and p.in_country is distinct from c.in_country
  and p.n_gazrefs = 1;
alter table fixes.location_corrections add primary key (wrong_location_id);

-- Location mentions with corrections applied. Same columns as public.api_locationmention,
-- plus the original placement and a flag.
create or replace view fixes.locationmention as
select m.id, m.text, m.start_word, m.end_word,
       coalesce(c.correct_in_country, m.in_country)     as in_country,
       coalesce(c.correct_gazref, m.gazref)             as gazref,
       coalesce(c.correct_feature_type, m.feature_type) as feature_type,
       m.pop_size, m.document_id,
       coalesce(c.correct_location_id, m.location_id)   as location_id,
       m.page_id, m.sentence_id,
       m.location_id                                    as original_location_id,
       (c.wrong_location_id is not null)                as corrected
from public.api_locationmention m
left join fixes.location_corrections c on c.wrong_location_id = m.location_id;

comment on table fixes.location_corrections is
  'One row per wrong placement. Applied by view fixes.locationmention; public tables untouched.';
