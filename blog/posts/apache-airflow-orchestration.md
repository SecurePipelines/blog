---
title: "Workflow Orchestration with Apache Airflow"
author: "DevCloudX Team"
date: "2026-03-18"
category: "Automation"
excerpt: "Schedule and manage complex data workflows with Apache Airflow"
tags: ["airflow", "workflow", "automation", "orchestration"]
slug: "apache-airflow-workflow-orchestration"
---

# Workflow Orchestration with Apache Airflow

Apache Airflow schedules, monitors, and manages complex data pipelines.

## DAG Definition

```python
from airflow import DAG
from airflow.operators.python import PythonOperator
from airflow.operators.bash import BashOperator
from datetime import datetime, timedelta

default_args = {
    'owner': 'data-team',
    'retries': 2,
    'retry_delay': timedelta(minutes=5),
}

dag = DAG(
    'daily_etl',
    default_args=default_args,
    description='Daily ETL pipeline',
    schedule_interval='0 2 * * *',  # 2 AM daily
    start_date=datetime(2024, 1, 1),
)

def extract_data():
    # Extract logic
    pass

def transform_data():
    # Transform logic
    pass

# Define tasks
extract = PythonOperator(
    task_id='extract',
    python_callable=extract_data,
    dag=dag,
)

transform = PythonOperator(
    task_id='transform',
    python_callable=transform_data,
    dag=dag,
)

load = BashOperator(
    task_id='load',
    bash_command='python /path/to/load.py',
    dag=dag,
)

# Dependencies
extract >> transform >> load
```

## Operators

### Python Operator
```python
PythonOperator(
    task_id='python_task',
    python_callable=my_function,
    op_kwargs={'param1': 'value'},
)
```

### SQL Operator
```python
SQLExecuteQueryOperator(
    task_id='sql_task',
    sql='SELECT * FROM users WHERE created_at > "{{ ds }}"',
    conn_id='postgres'
)
```

### Bash Operator
```python
BashOperator(
    task_id='bash_task',
    bash_command='curl {{ params.api_url }}',
    params={'api_url': 'https://api.example.com/data'}
)
```

## Error Handling

```python
from airflow.utils.decorators import apply_defaults

@apply_defaults
def my_task_with_retry(**context):
    try:
        do_something()
    except Exception as e:
        logger.error(f"Task failed: {e}")
        raise

task = PythonOperator(
    task_id='resilient_task',
    python_callable=my_task_with_retry,
    retries=3,
    retry_delay=timedelta(minutes=5),
)
```

## Monitoring

### XCom (Cross-Communication)
```python
task1 = PythonOperator(
    task_id='task1',
    python_callable=lambda: 'result'
)

task2 = PythonOperator(
    task_id='task2',
    python_callable=lambda ti: ti.xcom_pull(task_ids='task1')
)

task1 >> task2
```

### Alert on Failure
```python
from airflow.models import Variable

dag = DAG(
    'monitored_dag',
    on_failure_callback=lambda context: send_alert(
        f"Task {context['task'].task_id} failed"
    )
)
```

## Templating

```python
from airflow.models import Variable

sql = """
SELECT * FROM events
WHERE date = '{{ ds }}'
AND user_id = '{{ var.value.user_id }}'
"""

task = SQLExecuteQueryOperator(
    task_id='templated',
    sql=sql,
    provide_context=True,
)
```

## Deployment

### Docker Container
```dockerfile
FROM apache/airflow:latest
COPY dags/ /opt/airflow/dags/
COPY requirements.txt .
RUN pip install -r requirements.txt
```

### Kubernetes
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: airflow-runner
spec:
  containers:
  - name: airflow
    image: apache/airflow:latest
    env:
    - name: AIRFLOW_HOME
      value: /opt/airflow
    volumeMounts:
    - name: dags
      mountPath: /opt/airflow/dags
  volumes:
  - name: dags
    configMap:
      name: airflow-dags
```

## Best Practices

1. **Idempotent tasks** - Can rerun safely
2. **Set task timeouts** - Prevent hanging
3. **Monitor task duration** - Spot performance regressions
4. **Use sensors** - Wait for conditions
5. **Version control DAGs** - Track changes

## Conclusion

Airflow enables:
- Complex workflow orchestration
- Dependency management
- Error handling
- Monitoring and alerting
- Scalable pipeline execution

Standard for data engineering workflows.
