-- 070 | Verify Columns

select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'products'
order by ordinal_position;

select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'orders'
order by ordinal_position;

select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'order_audit_logs'
order by ordinal_position;
