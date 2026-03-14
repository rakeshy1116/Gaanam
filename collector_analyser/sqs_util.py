import logging
import boto3
import json

logger = logging.getLogger(__name__)

# Create SQS client
sqs = boto3.client('sqs', region_name="us-east-2")
queue_url = 'https://sqs.us-east-2.amazonaws.com/815490976597/gaanam-sqs'

def send_message(msgBody):
    logger.debug("Sending SQS message for user: %s", msgBody.get('user_id'))
    response = sqs.send_message(
        QueueUrl=queue_url,
        MessageAttributes={
            'User': {
                'DataType': 'String',
                'StringValue': 'User info'
            },
        },
        MessageBody=json.dumps(msgBody)
    )
    return response

def receive_message():
    while True:
        response = sqs.receive_message(
            QueueUrl=queue_url,
            AttributeNames=['All'],
            MaxNumberOfMessages=10,
            MessageAttributeNames=['All'],
            VisibilityTimeout=5,
            WaitTimeSeconds=1
        )
        if 'Messages' in response:
            break
        logger.debug("Waiting for messages in queue")

    message = response['Messages'][0]
    body = json.loads(message['Body'])
    receipt_handle = message['ReceiptHandle']

    sqs.delete_message(
        QueueUrl=queue_url,
        ReceiptHandle=receipt_handle
    )
    logger.info("Received and deleted SQS message for user: %s", body.get('user_id'))
    return body
