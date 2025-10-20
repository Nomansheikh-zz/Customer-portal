<!DOCTYPE html>
<html>
<head>
    <title>Operation Status Update</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            padding: 20px;
            margin: 0;
        }
        .container {
            max-width: 600px;
            margin: auto;
            background-color: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        h1 {
            color: #333;
            text-align: center;
        }
        p {
            margin-bottom: 10px;
        }
        .highlight {
            background-color: #f9f9f9;
            padding: 10px;
            border-radius: 4px;
            margin-top: 10px;
        }
        .time {
            font-weight: bold;
            color: #007bff;
        }
    </style>
</head>
<body>
<div class="container">
    <h1>Operation Status Update</h1>
    <p><strong>Technician Name:</strong> {{ \Auth::user()->name }}</p>
    <p><strong>PWO Number:</strong> {{ isset($model['pwo_qty_no']) ? explode('-', $model['pwo_qty_no'])[0] : 'Not specified' }}</p>
{{--    <p><strong>PWO Quantity:</strong> {{ isset($model['pwo_qty_no']) ? explode('-', $model['pwo_qty_no'])[1] : 'Not specified' }}</p>--}}
    <p><strong>PWO Status:</strong> On Hold</p>
    <p><strong>PWO Hold Time:</strong> {{ $onHoldtime ?? 'Not specified' }}</p>
    <p><strong>Reason:</strong> {{ $model->reason['title'] ?? 'Not specified' }}</p>
    <p><strong>PWO Title:</strong> {{ $model['title'] ?? 'Not specified' }}</p>
    @if(isset($model['operation_start']) || isset($model['operation_end']) || isset($model['actual_operation_start']) || isset($model['actual_operation_end']))
        <div class="highlight">
            @if(isset($model['operation_start']))
                <p><strong>Planned Starting Time:</strong> <span class="time">{{ date('h:i A', strtotime($model['operation_start'])) }}</span></p>
            @endif
            @if(isset($model['operation_end']))
                <p><strong>Planned Ending Time:</strong> <span class="time">{{ date('h:i A', strtotime($model['operation_end'])) }}</span></p>
            @endif
            @if(isset($model['actual_operation_start']))
                <p><strong>Actual Starting Time:</strong> <span class="time">{{ date('h:i A', strtotime($model['actual_operation_start'])) }}</span></p>
            @endif
            @if(isset($model['actual_operation_end']))
                <p><strong>Actual Ending Time:</strong> <span class="time">{{ date('h:i A', strtotime($model['actual_operation_end'])) }}</span></p>
            @endif
        </div>
    @endif
</div>
</body>
</html>
